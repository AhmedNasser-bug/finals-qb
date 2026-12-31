"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { Check, MessageSquareText, TrendingUp, AlertTriangle, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatLabel, type FullSubjectData, type RunRecord } from "@/lib/mold-types"
import { computeHakeGain } from "@/lib/study/pedagogical-metrics"
import { sanitizeFeedbackNote } from "@/lib/study/cognitive-metrics"
import { trackStudyEvent } from "@/lib/study/study-client"
import type { FeedbackDownfallTag, FeedbackTriggerReason } from "@/lib/study/study-types"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export const FEEDBACK_STORAGE_PREFIX = "finalist_study_feedback_v1_"

const DOWNFALL_OPTIONS: ReadonlyArray<{ id: FeedbackDownfallTag; label: string }> = [
  { id: "none_smooth", label: "None — felt smooth" },
  { id: "timer_stress", label: "Timer felt stressful" },
  { id: "navigation_unclear", label: "Hard to navigate" },
  { id: "too_hard", label: "Questions too hard" },
  { id: "wording_unclear", label: "Wording unclear" },
  { id: "too_many_steps", label: "Too many steps" },
]

interface StudyFeedbackModalProps {
  subject: FullSubjectData
  runs: RunRecord[]
  firstConceptTitle: string
  firstConceptDone: boolean
  triggerReason: FeedbackTriggerReason
  onClose: (submitted: boolean) => void
}

function RatingRow({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: number
  onChange: (n: number) => void
}) {
  return (
    <div className="space-y-1.5">
      <p id={id} className="font-sans text-xs sm:text-sm font-semibold text-foreground">
        {label}
      </p>
      <div role="group" aria-labelledby={id} className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num
          return (
            <button
              key={num}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(num)}
              className={cn(
                "min-h-[44px] min-w-[44px] rounded-sm font-mono text-sm font-bold tabular-nums cursor-pointer transition-colors",
                active
                  ? "ink-btn-gold"
                  : "ink-btn bg-card text-foreground hover:bg-surface-deep",
                FOCUS_CLASS
              )}
            >
              {num}
            </button>
          )
        })}
        <span className="font-mono text-[10px] text-muted-foreground ml-1">1=Low · 5=High</span>
      </div>
    </div>
  )
}

export function StudyFeedbackModal({
  subject,
  runs,
  firstConceptTitle,
  firstConceptDone,
  triggerReason,
  onClose,
}: StudyFeedbackModalProps) {
  const [learningRating, setLearningRating] = useState(4)
  const [usabilityRating, setUsabilityRating] = useState(4)
  const [motivationRating, setMotivationRating] = useState(4)
  const [selectedTags, setSelectedTags] = useState<FeedbackDownfallTag[]>([])
  const [note, setNote] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  const insights = useMemo(() => {
    const chrono = [...runs].sort((a, b) => a.date.localeCompare(b.date))
    const quizRuns = chrono.filter((r) => r.mode !== "flashcards")
    const baseline = quizRuns[0]?.score ?? chrono[0]?.score ?? null
    const latest = quizRuns[quizRuns.length - 1]?.score ?? chrono[chrono.length - 1]?.score ?? null
    const bestStreak = runs.reduce((m, r) => Math.max(m, r.streak ?? 0), 0)

    const catMap = new Map<string, number[]>()
    for (const r of quizRuns) {
      if (!r.selectedCategory) continue
      const arr = catMap.get(r.selectedCategory) ?? []
      arr.push(r.score)
      catMap.set(r.selectedCategory, arr)
    }
    let weakCategory: { id: string; avg: number } | null = null
    for (const [id, scores] of catMap.entries()) {
      const avg = Math.round(scores.reduce((s, n) => s + n, 0) / scores.length)
      if (avg < 75 && (!weakCategory || avg < weakCategory.avg)) {
        weakCategory = { id, avg }
      }
    }

    const latestCog = [...runs].reverse().find((r) => r.cognitiveMetrics)?.cognitiveMetrics ?? null
    const highHesitation = latestCog !== null && latestCog.hesitationIndex >= 1.35

    return { baseline, latest, bestStreak, weakCategory, latestCog, highHesitation }
  }, [runs])

  const markStatus = (status: "submitted" | "dismissed") => {
    if (triggerReason === "manual" && status === "dismissed") return
    try {
      window.localStorage.setItem(`${FEEDBACK_STORAGE_PREFIX}${subject.id}`, status)
    } catch {
      // ignore storage errors
    }
  }

  const handleDismiss = () => {
    markStatus("dismissed")
    onClose(false)
  }

  useEffect(() => {
    const el = dialogRef.current
    const prevFocus = document.activeElement as HTMLElement | null
    el?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        handleDismiss()
        return
      }
      if (e.key !== "Tab" || !el) return
      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((n) => n.tabIndex >= 0)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      if (prevFocus?.isConnected) prevFocus.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleTag = (tag: FeedbackDownfallTag) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag)
      if (tag === "none_smooth") return ["none_smooth"]
      return [...prev.filter((t) => t !== "none_smooth"), tag]
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanNote = sanitizeFeedbackNote(note)
    const hakeGain =
      insights.baseline !== null && insights.latest !== null
        ? computeHakeGain(insights.baseline, insights.latest)
        : null

    trackStudyEvent({
      subjectId: subject.id,
      eventType: "study_feedback",
      learningRating,
      usabilityRating,
      motivationRating,
      downfallTags: selectedTags.length > 0 ? selectedTags : undefined,
      feedbackNote: cleanNote || undefined,
      triggerReason,
      scorePct: insights.latest ?? undefined,
      baselineScorePct: insights.baseline ?? undefined,
      hakeGain: hakeGain ?? undefined,
      hesitationIndex: insights.latestCog?.hesitationIndex,
      errorRatePct: insights.latestCog?.errorRatePct,
      bestStreak: insights.bestStreak,
    })

    markStatus("submitted")
    setSubmitted(true)
    window.setTimeout(() => onClose(true), 850)
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-feedback-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center outline-none"
      onClick={handleDismiss}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-lg max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="min-w-0 flex-1">
            <span className="ink-stamp inline-flex items-center gap-1 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded-sm">
              <MessageSquareText className="w-3 h-3 shrink-0" aria-hidden="true" />
              QUICK CHECK-IN · 20 SEC
            </span>
            <h2 id="study-feedback-title" className="font-serif font-bold text-xl text-foreground mt-1">
              {firstConceptDone ? `Unit 01 Cleared — How Did It Go?` : "Quick Progress Check-In"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close study check-in"
            className={cn(
              "ink-btn bg-card text-foreground min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] p-1.5 rounded-sm inline-flex items-center justify-center cursor-pointer shrink-0",
              FOCUS_CLASS
            )}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4 min-h-0">
          {submitted ? (
            <div role="status" className="py-10 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-sm bg-status-success text-status-success-foreground border-2 border-frame flex items-center justify-center">
                <Check className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif font-bold text-xl text-foreground">
                Thank you — feedback saved!
              </h3>
              <p className="text-xs font-sans text-muted-foreground">
                Your anonymous ratings help improve the study flow.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Confirmed progress & downfalls snapshot */}
              <div className="bg-surface-deep border-2 border-frame rounded-sm p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-status-success">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Progress Confirmed</span>
                </div>
                <p className="font-mono text-xs text-foreground tabular-nums">
                  {runs.length} {runs.length === 1 ? "play" : "plays"}
                  {firstConceptDone ? ` · Unit 01 (${firstConceptTitle}) Cleared ✓` : ""}
                  {insights.baseline !== null && insights.latest !== null
                    ? ` · Accuracy ${insights.baseline}% → ${insights.latest}%`
                    : ""}
                  {insights.bestStreak > 0 ? ` · Best streak ${insights.bestStreak}` : ""}
                </p>
                {insights.weakCategory || insights.highHesitation ? (
                  <div className="flex items-start gap-1.5 font-sans text-xs text-status-warning pt-1 border-t border-frame/25">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {insights.weakCategory
                        ? `Spot to revisit: ${formatLabel(insights.weakCategory.id)} (${insights.weakCategory.avg}% avg). `
                        : ""}
                      {insights.highHesitation && insights.latestCog
                        ? `Higher hesitation (${insights.latestCog.hesitationIndex.toFixed(2)}×) — try Flashcards first.`
                        : ""}
                    </span>
                  </div>
                ) : (
                  <p className="font-sans text-xs text-muted-foreground pt-1 border-t border-frame/25">
                    Zero weak spots flagged so far — steady pace!
                  </p>
                )}
              </div>

              <RatingRow
                id="fb-learning"
                label="Did you understand or remember the concept better?"
                value={learningRating}
                onChange={setLearningRating}
              />
              <RatingRow
                id="fb-usability"
                label="Was it easy to know what to study next?"
                value={usabilityRating}
                onChange={setUsabilityRating}
              />
              <RatingRow
                id="fb-motivation"
                label="Did levels, streaks, or badges motivate you?"
                value={motivationRating}
                onChange={setMotivationRating}
              />

              <div className="space-y-1.5">
                <p className="font-sans text-xs sm:text-sm font-semibold text-foreground">
                  Any friction or downfall? (optional)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DOWNFALL_OPTIONS.map((opt) => {
                    const active = selectedTags.includes(opt.id)
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTag(opt.id)}
                        className={cn(
                          "min-h-[44px] sm:min-h-[34px] px-2.5 py-1.5 rounded-sm font-mono text-[11px] font-bold cursor-pointer",
                          active
                            ? "ink-btn bg-foreground text-background"
                            : "ink-btn bg-card text-foreground hover:bg-surface-deep",
                          FOCUS_CLASS
                        )}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="study-feedback-note"
                  className="block font-sans text-xs sm:text-sm font-semibold text-foreground"
                >
                  Quick note (optional)
                </label>
                <input
                  id="study-feedback-note"
                  type="text"
                  maxLength={280}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Anything confusing or awesome?"
                  className={cn(
                    "ink-input w-full min-h-[44px] px-3 py-2 text-xs font-sans rounded-sm bg-card text-foreground",
                    FOCUS_CLASS
                  )}
                />
                <p className="font-mono text-[10px] text-muted-foreground">
                  Anonymous — no name or email.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-frame/25">
                <button
                  type="button"
                  onClick={handleDismiss}
                  className={cn(
                    "ink-btn bg-card text-foreground hover:bg-surface-deep min-h-[44px] px-4 py-2 rounded-sm font-mono text-xs font-bold cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  Skip
                </button>
                <button
                  type="submit"
                  className={cn(
                    "ink-btn-gold min-h-[44px] px-5 py-2 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.1em] cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  Send Feedback →
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
