"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { Clock, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { GAME_MODES, type FullSubjectData, type GameModeId, type SetupConfig } from "@/lib/mold-types"
import { toSubjectData } from "@/lib/subject-persistence"
import { estimateModeDuration, questionCountForTimeBudget } from "@/lib/game/mode-duration"
import { getOfficialModeIcon } from "@/lib/roadmap/roadmap-icons"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"
import { PlaygroundConfigBar } from "./roadmap-playground-controls"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const PACE_PER_Q: Record<GameModeId, number> = {
  "full-revision": 35,
  flashcards: 15,
  speedrun: 18,
  blitz: 10,
  survival: 12,
  hardcore: 45,
  practice: 35,
}

interface RoadmapPlaygroundModalProps {
  subject: FullSubjectData
  onLaunch: (mode: GameModeId, config: SetupConfig) => void
  onClose: () => void
}

export function RoadmapPlaygroundModal({
  subject,
  onLaunch,
  onClose,
}: RoadmapPlaygroundModalProps) {
  const [selectedMode, setSelectedMode] = useState<GameModeId>("full-revision")
  const [activeBudget, setActiveBudget] = useState<number | null>(null)
  const [questionCount, setQuestionCount] = useState<number>(20)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [timeLimitEnabled, setTimeLimitEnabled] = useState<boolean>(true)
  const [hintsEnabled, setHintsEnabled] = useState<boolean>(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  const categories = useMemo(() => toSubjectData(subject).categories, [subject])
  const totalQuestions = subject.questions.length
  const totalFlashcards = subject.flashcards?.length ?? 0

  const scopedQuestions = useMemo(
    () =>
      selectedCategory
        ? subject.questions.filter((q) => q.category === selectedCategory)
        : subject.questions,
    [subject.questions, selectedCategory]
  )
  const hardQuestionCount = useMemo(
    () => scopedQuestions.filter((q) => q.difficulty === "Hard").length,
    [scopedQuestions]
  )

  const estimates = useMemo(() => {
    return GAME_MODES.map((m) => {
      const defaultTimed = m.id === "speedrun" || m.id === "blitz" || m.id === "survival"
      const isUntimedOnly =
        m.id === "practice" || m.id === "flashcards" || m.id === "full-revision"
      return estimateModeDuration({
        mode: m.id,
        requestedQuestionCount: questionCount,
        totalQuestions,
        totalFlashcards,
        hardQuestionCount,
        selectedCategoryCount: selectedCategory ? scopedQuestions.length : null,
        timeLimitEnabled: isUntimedOnly
          ? false
          : m.id === selectedMode
            ? timeLimitEnabled
            : defaultTimed,
      })
    })
  }, [
    selectedMode,
    questionCount,
    totalQuestions,
    totalFlashcards,
    hardQuestionCount,
    selectedCategory,
    scopedQuestions.length,
    timeLimitEnabled,
  ])

  const selectedMeta = GAME_MODES.find((m) => m.id === selectedMode) ?? GAME_MODES[0]
  const selectedEstimate = estimates.find((e) => e.mode === selectedMode) ?? estimates[0]

  useEffect(() => {
    const el = dialogRef.current
    const prevFocus = document.activeElement as HTMLElement | null
    el?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== "Tab" || !el) return
      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.tabIndex >= 0)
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
  }, [onClose])

  const handleSelectBudget = (budget: number | null) => {
    setActiveBudget(budget)
    if (budget === null) {
      setQuestionCount(0)
      return
    }
    const pace = PACE_PER_Q[selectedMode] ?? 35
    setQuestionCount(questionCountForTimeBudget(budget, scopedQuestions.length, pace))
  }

  const handleSelectMode = (mode: GameModeId) => {
    setSelectedMode(mode)
    setTimeLimitEnabled(mode === "speedrun" || mode === "blitz" || mode === "survival")
    setHintsEnabled(mode === "practice")
  }

  const handleLaunch = () => {
    if (selectedEstimate.unavailableReason) return
    onLaunch(selectedMode, {
      timeLimitEnabled:
        selectedMode === "practice" || selectedMode === "flashcards" || selectedMode === "full-revision"
          ? false
          : timeLimitEnabled,
      hintsEnabled: selectedMode === "flashcards" ? false : hintsEnabled,
      questionCount: selectedMode === "full-revision" ? 0 : questionCount,
      selectedCategory: selectedCategory,
    })
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="playground-modal-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center outline-none"
      onClick={onClose}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Non-scrolling header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="min-w-0 flex-1">
            <span className="ink-stamp inline-block bg-accent text-accent-foreground text-[10px] px-2 py-0.5 rounded-sm">
              CUSTOM TRAINING · ALL 7 STYLES
            </span>
            <h2 id="playground-modal-title" className="font-serif font-bold text-xl text-foreground mt-1">
              Train on Anything You Want
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom training"
            className={cn(
              "ink-btn bg-card text-foreground min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] p-1.5 rounded-sm inline-flex items-center justify-center cursor-pointer shrink-0",
              FOCUS_CLASS
            )}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Inner scrollable body (Rule #28) */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4 min-h-0">
          <PlaygroundConfigBar
            selectedMode={selectedMode}
            activeBudget={activeBudget}
            questionCount={questionCount}
            scopedQuestionCount={scopedQuestions.length}
            totalQuestions={totalQuestions}
            selectedCategory={selectedCategory}
            categories={categories}
            timeLimitEnabled={timeLimitEnabled}
            hintsEnabled={hintsEnabled}
            onSelectBudget={handleSelectBudget}
            onSelectCount={(c) => {
              setActiveBudget(null)
              setQuestionCount(c)
            }}
            onSelectCategory={setSelectedCategory}
            onToggleTimeLimit={() => setTimeLimitEnabled((prev) => !prev)}
            onToggleHints={() => setHintsEnabled((prev) => !prev)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {GAME_MODES.map((m, idx) => {
              const est = estimates[idx]
              const iconMeta = getOfficialModeIcon(m.id)
              const active = selectedMode === m.id
              const disabled = Boolean(est.unavailableReason)
              const fitsBudget = activeBudget === null || est.estimatedMinutes <= activeBudget
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() => handleSelectMode(m.id)}
                  className={cn(
                    "rounded-sm p-3 text-left flex items-start gap-3 min-h-[76px] min-w-0 transition-colors",
                    disabled
                      ? "border-2 border-border bg-muted text-muted-foreground cursor-not-allowed opacity-70"
                      : active
                        ? "ink-frame-sm bg-primary/15 text-foreground cursor-pointer"
                        : "ink-btn bg-card hover:bg-surface-deep text-foreground cursor-pointer",
                    !disabled && !fitsBudget && !active && "opacity-75",
                    FOCUS_CLASS
                  )}
                >
                  <div className="w-11 h-11 rounded-sm bg-surface-deep border-2 border-frame flex items-center justify-center shrink-0 p-1">
                    <RoadmapIcon id={iconMeta.id} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono text-xs font-bold text-foreground uppercase">
                        {m.label}
                      </span>
                      <span
                        className={cn(
                          "ink-stamp px-1.5 py-0.5 text-[9px] leading-none rounded-sm tabular-nums inline-flex items-center gap-1 shrink-0",
                          disabled
                            ? "bg-muted text-muted-foreground border-border"
                            : activeBudget !== null && fitsBudget
                              ? "bg-status-success text-status-success-foreground border-frame"
                              : "bg-foreground text-background border-frame"
                        )}
                      >
                        <Clock className="w-2.5 h-2.5" aria-hidden="true" />
                        <span>{disabled ? "N/A" : est.label}</span>
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {disabled
                        ? est.unavailableReason
                        : `${est.effectiveCount} ${est.unitLabel} · ${est.paceNote}`}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Non-scrolling launch footer */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-t-2 border-frame bg-surface-deep shrink-0 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0 font-mono text-xs text-foreground tabular-nums">
            <span className="font-bold">{selectedMeta.label}</span>
            <span className="text-muted-foreground">
              {" · "}
              {selectedEstimate.effectiveCount} {selectedEstimate.unitLabel}
              {" · "}
              {selectedEstimate.label}
            </span>
          </div>
          <button
            type="button"
            disabled={Boolean(selectedEstimate.unavailableReason)}
            onClick={handleLaunch}
            className={cn(
              "min-h-[44px] sm:min-h-[38px] px-5 py-2 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em]",
              selectedEstimate.unavailableReason
                ? "border-2 border-border bg-muted text-muted-foreground cursor-not-allowed"
                : "ink-btn-gold cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Start {selectedMeta.label} →
          </button>
        </div>
      </div>
    </div>
  )
}
