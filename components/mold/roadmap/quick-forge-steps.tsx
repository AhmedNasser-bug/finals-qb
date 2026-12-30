"use client"

import React from "react"
import { Check, ChevronDown, ChevronUp, Copy, Eye } from "lucide-react"
import { cn } from "@/lib/utils"
import type { StudyGoalPreset } from "@/lib/mold-types"
import { AiBotLauncher } from "@/components/mold/subject/ai-bot-launcher"

export { QuickForgeStep3 } from "./quick-forge-step-paste"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export const GOAL_OPTIONS: ReadonlyArray<{ id: StudyGoalPreset; label: string; hint: string }> = [
  { id: "finals_prep", label: "Finals", hint: "Balanced warmups + boss + mock" },
  { id: "concept_journey", label: "Concept", hint: "Calm mastery & flashcards first" },
  { id: "quick_drill", label: "Quick", hint: "Timed blitz & high-pressure drills" },
]

interface QuickForgeStep1Props {
  courseName: string
  setCourseName: (val: string) => void
  studyGoal: StudyGoalPreset
  setStudyGoal: (val: StudyGoalPreset) => void
  onOpenFullImporter?: () => void
  onSkipToPaste: () => void
  onNext: () => void
}

export function QuickForgeStep1({
  courseName,
  setCourseName,
  studyGoal,
  setStudyGoal,
  onOpenFullImporter,
  onSkipToPaste,
  onNext,
}: QuickForgeStep1Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="quick-forge-course"
          className="block font-mono text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground"
        >
          Course Name
        </label>
        <input
          id="quick-forge-course"
          type="text"
          value={courseName}
          enterKeyHint="next"
          autoComplete="off"
          onChange={(e) => setCourseName(e.target.value)}
          placeholder="e.g., Algorithms CS204"
          className={cn("ink-input w-full px-3 py-2 text-sm font-sans min-h-[44px]", FOCUS_CLASS)}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="block font-mono text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground mb-1">
          Pick Goal (Shapes Your Roadmap Moods)
        </legend>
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
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onSkipToPaste}
          className={cn(
            "min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-mono underline text-foreground hover:text-primary cursor-pointer",
            FOCUS_CLASS
          )}
        >
          Already have output? Skip to paste →
        </button>
        {onOpenFullImporter && (
          <button
            type="button"
            onClick={onOpenFullImporter}
            className={cn(
              "min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-mono underline text-muted-foreground hover:text-foreground cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Open full importer wizard
          </button>
        )}
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onNext}
          className={cn(
            "ink-btn-gold min-h-[44px] sm:min-h-[36px] px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer",
            FOCUS_CLASS
          )}
        >
          Next: Copy Prompt →
        </button>
      </div>
    </div>
  )
}

interface QuickForgeStep2Props {
  targetQuestionCount: number
  generatedPrompt: string
  copiedPrompt: boolean
  showPromptPreview: boolean
  onTogglePreview: () => void
  onCopyPrompt: () => void
  onBack: () => void
  onNext: () => void
}

export function QuickForgeStep2({
  targetQuestionCount,
  generatedPrompt,
  copiedPrompt,
  showPromptPreview,
  onTogglePreview,
  onCopyPrompt,
  onBack,
  onNext,
}: QuickForgeStep2Props) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopyPrompt}
          className={cn(
            "ink-btn-gold min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
            FOCUS_CLASS
          )}
        >
          {copiedPrompt ? <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          <span>{copiedPrompt ? "Prompt Copied!" : "Copy 1-Click AI Prompt ($0)"}</span>
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {copiedPrompt ? "AI prompt copied to clipboard" : ""}
        </span>
        <button
          type="button"
          aria-expanded={showPromptPreview}
          aria-controls="quick-forge-prompt-preview"
          onClick={onTogglePreview}
          className={cn(
            "ink-btn bg-card text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
            FOCUS_CLASS
          )}
        >
          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{showPromptPreview ? "Hide Prompt" : "Preview Prompt"}</span>
          {showPromptPreview ? <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
        </button>
      </div>
      {showPromptPreview && (
        <div id="quick-forge-prompt-preview" className="bg-surface-deep border-2 border-frame rounded-sm p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold text-muted-foreground">
            <span>AI STUDY PROMPT · {targetQuestionCount} QS · AUTO SUBCATEGORIES</span>
            <span className="tabular-nums">{generatedPrompt.length.toLocaleString()} CHARS</span>
          </div>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground leading-relaxed select-all bg-card border border-frame/40 rounded-sm p-2.5">
            {generatedPrompt}
          </pre>
        </div>
      )}
      <AiBotLauncher compact />
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button type="button" onClick={onBack} className={cn("min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-mono underline text-muted-foreground hover:text-foreground cursor-pointer", FOCUS_CLASS)}>
          ← Back
        </button>
        <button type="button" onClick={onNext} className={cn("ink-btn-gold min-h-[44px] sm:min-h-[36px] px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer", FOCUS_CLASS)}>
          Next: Paste AI Output →
        </button>
      </div>
    </div>
  )
}
