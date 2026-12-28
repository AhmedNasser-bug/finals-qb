"use client"

import React, { useMemo } from "react"
import { Copy, Check, Info, FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ValidationResult } from "@/lib/subject-persistence"
import { formatLabel, type FullSubjectData } from "@/lib/mold-types"

const FOCUS_OUTLINE =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export type WizardValidationState = "idle" | "validating" | "valid" | "error"

interface StepCopyPromptProps {
  compiledPrompt: string
  promptCopied: boolean
  onCopyPrompt: () => void
}

export function StepCopyPrompt({
  compiledPrompt,
  promptCopied,
  onCopyPrompt,
}: StepCopyPromptProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-status-info text-status-info-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          {"STEP 04 // PROMPT_GENERATION"}
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight">
          Generate & Copy Socratic AI Prompt
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Below is the dynamically constructed prompt guiding the AI to output valid, structured questions that match your choices. Copy this prompt and paste it into Gemini, Claude, or ChatGPT.
        </p>
      </div>

      <div className="ink-frame-sm rounded-sm bg-card">
        <div className="p-3 sm:p-4 bg-surface-deep border-b-2 border-frame flex flex-wrap items-center justify-between gap-2 rounded-t-sm">
          <span className="text-[10px] font-mono text-foreground uppercase tracking-[0.12em] font-bold flex items-center gap-1.5 min-w-0">
            <FileText className="w-3.5 h-3.5 text-status-info shrink-0" aria-hidden="true" />
            <span className="break-words">SYSTEM PROMPT INSTRUCTION BUNDLE</span>
          </span>
          <button
            type="button"
            onClick={onCopyPrompt}
            aria-label={promptCopied ? "Prompt copied to clipboard" : "Copy compiled AI prompt to clipboard"}
            className={cn(
              "text-xs font-mono font-bold uppercase tracking-[0.12em] px-4 py-1.5 min-h-[36px] rounded-sm cursor-pointer inline-flex items-center gap-1.5 shrink-0",
              FOCUS_OUTLINE,
              promptCopied
                ? "ink-btn bg-status-success text-status-success-foreground hover:bg-status-success/90"
                : "ink-btn-primary"
            )}
          >
            {promptCopied ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>COPY PROMPT</span>
              </>
            )}
          </button>
          <span role="status" aria-live="polite" className="sr-only">
            {promptCopied ? "Prompt copied to clipboard" : ""}
          </span>
        </div>
        <textarea
          readOnly
          value={compiledPrompt}
          aria-label="Compiled AI Prompt"
          spellCheck={false}
          className="w-full bg-background border-0 font-mono text-xs leading-relaxed p-4 text-foreground rounded-b-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground resize-y h-64 overflow-x-auto cursor-text"
        />
      </div>

      <div className="ink-frame-sm bg-card border-status-info border-l-4 p-4 rounded-sm flex items-start gap-3">
        <Info className="w-4 h-4 text-status-info shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs leading-relaxed font-sans text-foreground min-w-0 flex-1">
          <span className="font-mono font-bold text-foreground uppercase tracking-[0.1em] block">
            Next Steps:
          </span>
          <ol className="list-decimal list-inside space-y-1 mt-1 text-muted-foreground">
            <li>Copy the prompt above.</li>
            <li>Paste it into your favorite LLM (Claude-3.5-Sonnet or Gemini-1.5-Pro recommended).</li>
            <li>Wait for the LLM to output the raw JSON block.</li>
            <li>
              Copy the JSON and click <strong className="text-foreground">CONTINUE</strong> to paste and merge.
            </li>
          </ol>
        </div>
      </div>
    </div>
  )
}

interface StepPasteMergeProps {
  jsonInput: string
  onJsonChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  validationState: WizardValidationState
  validationResult: ValidationResult | null
  parsedPreview: FullSubjectData | null
}

export function StepPasteMerge({
  jsonInput,
  onJsonChange,
  validationState,
  validationResult,
  parsedPreview,
}: StepPasteMergeProps) {
  const previewCategories = useMemo(() => {
    if (!parsedPreview) return "—"
    const cats = new Set<string>()
    for (const q of parsedPreview.questions) {
      if (q.id !== "q-default-1") {
        cats.add(q.category)
      }
    }
    const formatted: string[] = []
    for (const cat of cats) {
      formatted.push(formatLabel(cat))
    }
    return formatted.join(", ") || "—"
  }, [parsedPreview])

  const parsedQuestionCount = parsedPreview
    ? parsedPreview.questions.filter((q) => q.id !== "q-default-1").length
    : 0
  const parsedFlashcardCount = parsedPreview ? (parsedPreview.flashcards?.length ?? 0) : 0

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-status-success text-status-success-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          {"STEP 05 // PASTE_AND_MERGE_DATA"}
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight">
          Paste & Validate AI Output
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Paste the generated JSON block here. We will validate it, automatically repair syntax/escape flaws, and preview the parsed questions and flashcards before merging.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="ai-json-input"
          className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase"
        >
          Paste AI Generated JSON
        </label>
        <textarea
          id="ai-json-input"
          value={jsonInput}
          onChange={onJsonChange}
          spellCheck={false}
          {...(validationState === "error" ? { "aria-invalid": "true" as const } : {})}
          placeholder="Paste your JSON here (e.g. { 'questions': [ ... ] })"
          className={cn(
            "w-full ink-input px-4 py-3 font-mono text-xs text-foreground placeholder:text-muted-foreground min-h-[160px] resize-y rounded-sm overflow-x-auto",
            FOCUS_OUTLINE,
            validationState === "valid"
              ? "border-status-success"
              : validationState === "error"
              ? "border-status-danger"
              : "border-frame"
          )}
        />
      </div>

      {/* Validation Feedback HUD */}
      {validationState !== "idle" && (
        <div className="ink-frame-sm bg-surface-deep p-4 sm:p-5 rounded-sm space-y-4">
          <div
            {...(validationState === "validating"
              ? { role: "status", "aria-live": "polite" as const }
              : validationState === "error" && (!validationResult || validationResult.errors.length === 0)
              ? { role: "alert" }
              : {})}
            className="flex flex-wrap items-center gap-2.5"
          >
            <span
              aria-hidden="true"
              className={cn(
                "w-2.5 h-2.5 rounded-full shrink-0 border border-frame",
                validationState === "validating"
                  ? "bg-primary animate-pulse"
                  : validationState === "valid"
                  ? "bg-status-success"
                  : "bg-status-danger"
              )}
            />
            <span
              className={cn(
                "text-xs font-mono font-bold uppercase tracking-[0.12em]",
                validationState === "valid"
                  ? "text-status-success"
                  : validationState === "error"
                  ? "text-status-danger"
                  : "text-foreground"
              )}
            >
              {validationState === "validating"
                ? "Validating data..."
                : validationState === "valid"
                ? "✓ Data Completely Validated"
                : "✕ Validation Errors Detected"}
            </span>
          </div>

          {validationResult && (
            <div className="text-xs font-sans space-y-3 leading-relaxed">
              {/* Errors list */}
              {validationResult.errors.length > 0 && (
                <div
                  role="alert"
                  className="bg-card border-2 border-status-danger border-l-4 p-3 rounded-sm text-foreground font-mono text-xs space-y-1.5"
                >
                  <p className="font-bold uppercase tracking-[0.1em] text-status-danger">
                    <span aria-hidden="true">✕ </span>
                    Errors ({validationResult.errors.length}):
                  </p>
                  <ul className="space-y-1">
                    {validationResult.errors.map((err, idx) => (
                      <li key={idx} className="flex gap-2 items-start break-words">
                        <span aria-hidden="true" className="text-status-danger font-bold shrink-0">
                          •
                        </span>
                        <span className="min-w-0 flex-1">{err}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings list */}
              {validationResult.warnings.length > 0 && (
                <div
                  role="status"
                  className="bg-card border-2 border-status-warning border-l-4 p-3 rounded-sm text-foreground font-mono text-xs space-y-1.5"
                >
                  <p className="font-bold uppercase tracking-[0.1em] text-status-warning">
                    <span aria-hidden="true">⚠ </span>
                    Auto-Fix Warnings ({validationResult.warnings.length}):
                  </p>
                  <ul className="space-y-1">
                    {validationResult.warnings.map((warn, idx) => (
                      <li key={idx} className="flex gap-2 items-start break-words">
                        <span aria-hidden="true" className="text-status-warning font-bold shrink-0">
                          !
                        </span>
                        <span className="min-w-0 flex-1">{warn}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Successful preview stats */}
              {validationState === "valid" && parsedPreview && (
                <div
                  role="status"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-card p-4 border-2 border-frame rounded-sm text-foreground font-mono"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] text-muted-foreground block uppercase tracking-[0.1em] font-bold">
                      Parsed Questions:
                    </span>
                    <span className="text-xl font-bold text-foreground tabular-nums">
                      {parsedQuestionCount}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-muted-foreground block uppercase tracking-[0.1em] font-bold">
                      Parsed Flashcards:
                    </span>
                    <span className="text-xl font-bold text-foreground tabular-nums">
                      {parsedFlashcardCount}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-muted-foreground block uppercase tracking-[0.1em] font-bold">
                      Target Categories:
                    </span>
                    <span className="text-xs font-bold text-foreground break-words block mt-1">
                      {previewCategories}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
