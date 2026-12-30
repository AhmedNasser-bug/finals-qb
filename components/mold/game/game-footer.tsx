"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useGameEngine } from "@/lib/game-engine"
import { Lightbulb, SkipForward } from "lucide-react"

interface GameFooterProps {
  onHintRequest: () => void
  onNextOverride?: () => void
  onSkipOverride?: () => void
  initialLockRemaining: number
  hintTimeRemaining: number
  hintUsedThisQuestion: boolean
  showHint: boolean
  autoNext: boolean
  onToggleAutoNext: () => void
  autoNextPending: boolean
}

export function GameFooter({
  onHintRequest,
  onNextOverride,
  onSkipOverride,
  initialLockRemaining,
  hintTimeRemaining,
  hintUsedThisQuestion,
  showHint,
  autoNext,
  onToggleAutoNext,
  autoNextPending,
}: GameFooterProps) {
  const { state, revealAnswer, nextQuestion } = useGameEngine()
  const { isRevealed, selectedOption, config, currentIndex, questions } = state

  const isLast = currentIndex >= questions.length - 1
  const canSubmit = selectedOption !== null && !isRevealed
  const canHint =
    config.hintsEnabled && !isRevealed && initialLockRemaining === 0 && !hintUsedThisQuestion && !showHint

  const handleNext = onNextOverride ?? nextQuestion
  const handleSkip = onSkipOverride ?? nextQuestion

  let hintLabel = "Hint"
  let hintTitle = "Show a hint (H)"
  if (initialLockRemaining > 0) {
    hintLabel = `${initialLockRemaining}s`
    hintTitle = `Hint unlocks in ${initialLockRemaining} seconds`
  } else if (showHint) {
    hintLabel = `${hintTimeRemaining}s`
    hintTitle = `Hint active: ${hintTimeRemaining} seconds remaining`
  } else if (hintUsedThisQuestion) {
    hintLabel = "Used"
    hintTitle = "Hint already used for this question"
  }

  const primaryLabel = isRevealed
    ? isLast
      ? "See Results →"
      : "Next Question →"
    : canSubmit
      ? `Check ${selectedOption}`
      : "Pick an Answer"

  return (
    <footer className="tex-surface-deep border-t-2 border-frame px-3 sm:px-6 lg:px-10 py-2.5 flex flex-col gap-2 shrink-0">
      {/* Row 1: Fixed-height primary controls (zero wrap jump post-reveal) */}
      <div className="flex items-center gap-2 sm:gap-3 h-11 sm:h-12 max-w-4xl w-full mx-auto">
        {config.hintsEnabled && !isRevealed && (
          <button
            type="button"
            onClick={onHintRequest}
            disabled={!canHint}
            aria-label={hintTitle}
            title={hintTitle}
            className={cn(
              "min-h-[44px] h-full px-3 font-mono text-xs font-bold rounded-sm inline-flex items-center justify-center gap-1.5 shrink-0 tabular-nums focus-ring cursor-pointer disabled:cursor-not-allowed",
              canHint
                ? "ink-btn bg-card hover:bg-secondary text-foreground"
                : showHint
                  ? "border-2 border-status-info bg-status-info/15 text-foreground"
                  : "border-2 border-border bg-surface-deep text-muted-foreground"
            )}
          >
            <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{hintLabel}</span>
          </button>
        )}

        <div className="flex-1 h-full min-w-0">
          {!isRevealed ? (
            <button
              type="button"
              onClick={revealAnswer}
              disabled={!canSubmit}
              title={!canSubmit ? "Select an option first (1–4 or click)" : "Check selected answer (Enter or Space)"}
              className={cn(
                "w-full min-h-[44px] h-full font-mono text-xs sm:text-sm font-bold tracking-[0.06em] rounded-sm flex items-center justify-center gap-2 focus-ring",
                canSubmit
                  ? "ink-btn-primary cursor-pointer"
                  : "bg-secondary text-muted-foreground border-2 border-frame/40 cursor-not-allowed"
              )}
            >
              <span className="truncate">{primaryLabel}</span>
              {canSubmit && (
                <span
                  className="hidden sm:inline-flex text-[11px] px-1.5 py-0.5 bg-foreground text-background rounded-sm font-mono font-bold leading-none select-none"
                  aria-hidden="true"
                >
                  ↵
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              title={isLast ? "See results (Enter or Space)" : "Next question (Enter or Space)"}
              className="relative overflow-hidden w-full min-h-[44px] h-full ink-btn-primary font-mono text-xs sm:text-sm font-bold tracking-[0.06em] focus-ring rounded-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {autoNextPending && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 bg-foreground/15 survival-stress-fill-active"
                  style={{ animationDuration: "1100ms", animationDirection: "reverse" }}
                />
              )}
              <span className="relative z-10">{primaryLabel}</span>
              <span
                className="relative z-10 hidden sm:inline-flex text-[11px] px-1.5 py-0.5 bg-foreground text-background rounded-sm font-mono font-bold leading-none select-none"
                aria-hidden="true"
              >
                ↵
              </span>
            </button>
          )}
        </div>

        {!isRevealed && (
          <button
            type="button"
            onClick={handleSkip}
            title="Skip question"
            aria-label="Skip question"
            className="ink-btn min-h-[44px] min-w-[44px] h-full px-3 bg-card hover:bg-secondary text-foreground font-mono text-xs font-bold rounded-sm inline-flex items-center justify-center gap-1.5 shrink-0 focus-ring cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Skip</span>
          </button>
        )}
      </div>

      {/* Row 2: Persistent calm controls (no layout jump, fixed aria-pressed label) */}
      <div className="flex items-center justify-between gap-2 max-w-4xl w-full mx-auto text-xs font-mono">
        <span className="hidden sm:inline text-muted-foreground">
          {config.hintsEnabled ? "1–4 select · H hint · Enter check" : "1–4 select · Enter check"}
        </span>
        <button
          type="button"
          onClick={onToggleAutoNext}
          aria-pressed={autoNext}
          title="Advance automatically 1.1s after correct answers only"
          className={cn(
            "ms-auto min-h-[44px] sm:min-h-[30px] px-2.5 rounded-sm border-2 font-bold inline-flex items-center gap-1.5 cursor-pointer focus-ring transition-colors",
            autoNext
              ? "border-frame bg-foreground text-background"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "w-2 h-2 rounded-full",
              autoNext ? "bg-primary" : "bg-muted-foreground/50"
            )}
          />
          <span>Auto-next</span>
        </button>
      </div>
    </footer>
  )
}
