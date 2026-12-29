"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { Check, ChevronDown, ChevronUp, Copy, Eye, Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  parseSubjectJson,
  validateSubjectData,
} from "@/lib/subject-persistence"
import { SubjectPromptBuilder } from "@/lib/subject/prompt-builder"
import type { FullSubjectData, StudyGoalPreset } from "@/lib/mold-types"
import { trackStudyEvent } from "@/lib/study/study-client"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const GOAL_OPTIONS: ReadonlyArray<{ id: StudyGoalPreset; label: string; hint: string }> = [
  { id: "finals_prep", label: "Finals", hint: "Balanced warmups + boss + mock" },
  { id: "concept_journey", label: "Concept", hint: "Calm mastery & flashcards first" },
  { id: "quick_drill", label: "Quick", hint: "Timed blitz & high-pressure drills" },
]

interface QuickSubjectForgeModalProps {
  existingIds: string[]
  onCreated: (subject: FullSubjectData) => void
  onOpenFullImporter?: () => void
  onClose: () => void
}

export function QuickSubjectForgeModal({
  existingIds,
  onCreated,
  onOpenFullImporter,
  onClose,
}: QuickSubjectForgeModalProps) {
  const [step, setStep] = useState<1 | 2>(1)
  const [courseName, setCourseName] = useState("")
  const [studyGoal, setStudyGoal] = useState<StudyGoalPreset>("finals_prep")
  const [jsonText, setJsonText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [showPromptPreview, setShowPromptPreview] = useState(false)
  const startedAtRef = useRef<number>(Date.now())
  const dialogRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const targetQuestionCount = studyGoal === "quick_drill" ? 12 : 25
  const generatedPrompt = useMemo(
    () =>
      new SubjectPromptBuilder()
        .setTopic(courseName.trim() || "My Course")
        .setQuestionCount(targetQuestionCount)
        .build(),
    [courseName, targetQuestionCount]
  )

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt)
      setCopiedPrompt(true)
      window.setTimeout(() => setCopiedPrompt(false), 2000)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = generatedPrompt
      ta.setAttribute("readonly", "")
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
      setCopiedPrompt(true)
      window.setTimeout(() => setCopiedPrompt(false), 2000)
    }
  }

  const processPayload = (rawInput: string) => {
    setError(null)
    const parsed = parseSubjectJson(rawInput)
    if (parsed.parseError !== undefined) {
      setError(parsed.parseError || "Invalid JSON payload. Paste the JSON deck from your AI app.")
      return
    }

    const validated = validateSubjectData(parsed.data)
    if (!validated.valid || !validated.subject) {
      setError(validated.errors[0] || "Could not validate subject deck.")
      return
    }

    const candidate = validated.subject
    const trimmedName = courseName.trim()
    const finalSubject: FullSubjectData = {
      ...candidate,
      id: existingIds.includes(candidate.id)
        ? `${candidate.id}-${Date.now().toString(36).slice(-4)}`
        : candidate.id,
      name: trimmedName || candidate.name,
      config: {
        ...candidate.config,
        title: trimmedName || candidate.config.title,
        studyGoal,
      },
    }

    trackStudyEvent({
      subjectId: finalSubject.id,
      eventType: "subject_created",
      durationMs: Math.max(0, Date.now() - startedAtRef.current),
      studyGoal,
      createMethod: "quick_forge",
    })

    onCreated(finalSubject)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = String(reader.result ?? "")
      setJsonText(content)
      processPayload(content)
    }
    reader.readAsText(file)
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-forge-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-lg max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b-2 border-frame pb-3">
            <div>
              <span className="ink-stamp inline-block whitespace-nowrap bg-foreground text-background text-[10px] px-2 py-0.5">
                + NEW SUBJECT · STEP {step} OF 2
              </span>
              <h2 id="quick-forge-title" className="font-serif font-bold text-xl text-foreground mt-1">
                {step === 1 ? "Name your deck & goal" : "Drop JSON or copy prompt"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick subject creator"
              className={cn(
                "ink-btn bg-surface-deep text-foreground min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] p-1.5 rounded-sm inline-flex items-center justify-center cursor-pointer",
                FOCUS_CLASS
              )}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {step === 1 ? (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  1 · Course Name
                </span>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="e.g., Algorithms CS204"
                  className={cn("ink-input w-full px-3 py-2 text-sm font-sans", FOCUS_CLASS)}
                />
              </label>

              <div className="space-y-2">
                <span className="block font-mono text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  Pick Goal (Shapes Your Roadmap Moods)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {GOAL_OPTIONS.map((g) => {
                    const active = studyGoal === g.id
                    return (
                      <button
                        key={g.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStudyGoal(g.id)}
                        className={cn(
                          "ink-btn min-h-[44px] sm:min-h-[36px] py-2.5 px-2 rounded-sm font-mono text-xs font-bold cursor-pointer text-center",
                          active ? "bg-primary text-primary-foreground" : "bg-surface-deep text-foreground",
                          FOCUS_CLASS
                        )}
                      >
                        {g.label}
                      </button>
                    )
                  })}
                </div>
                <p className="text-xs font-sans text-muted-foreground">
                  {GOAL_OPTIONS.find((g) => g.id === studyGoal)?.hint}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {onOpenFullImporter ? (
                  <button
                    type="button"
                    onClick={onOpenFullImporter}
                    className={cn("min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-mono underline text-muted-foreground hover:text-foreground cursor-pointer", FOCUS_CLASS)}
                  >
                    Open full 5-step importer
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className={cn(
                    "ink-btn-gold min-h-[44px] sm:min-h-[36px] px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  Next Step →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className={cn(
                    "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                  {copiedPrompt ? "Copied BYO Prompt" : "Copy 1-Click AI Prompt ($0)"}
                </button>

                <button
                  type="button"
                  aria-expanded={showPromptPreview}
                  aria-controls="quick-forge-prompt-preview"
                  onClick={() => setShowPromptPreview((prev) => !prev)}
                  className={cn(
                    "ink-btn bg-card text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showPromptPreview ? "Hide Prompt" : "Preview Prompt"}</span>
                  {showPromptPreview ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "ink-btn bg-card text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  Upload .json
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {showPromptPreview && (
                <div
                  id="quick-forge-prompt-preview"
                  className="bg-surface-deep border-2 border-frame rounded-sm p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold text-muted-foreground">
                    <span>
                      BYO AI PROMPT · {targetQuestionCount} QS · AUTO SUBCATEGORIES
                    </span>
                    <span className="tabular-nums">
                      {generatedPrompt.length.toLocaleString()} CHARS
                    </span>
                  </div>
                  <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground leading-relaxed select-all bg-card border border-frame/40 rounded-sm p-2.5">
                    {generatedPrompt}
                  </pre>
                </div>
              )}

              <textarea
                value={jsonText}
                onChange={(e) => {
                  setJsonText(e.target.value)
                  setError(null)
                }}
                rows={6}
                placeholder='Paste generated subject JSON here…'
                className={cn("ink-input w-full p-3 text-xs font-mono resize-y", FOCUS_CLASS)}
              />

              {error && (
                <p role="alert" className="text-xs font-mono text-status-danger">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowPromptPreview(false)
                    setStep(1)
                  }}
                  className={cn("min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-mono underline text-muted-foreground hover:text-foreground cursor-pointer", FOCUS_CLASS)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => processPayload(jsonText)}
                  className={cn(
                    "ink-btn-gold min-h-[44px] sm:min-h-[36px] px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  Build My Roadmap →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
