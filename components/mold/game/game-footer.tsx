"use client"

import { useGameEngine } from "@/lib/game-engine"
import * as React from "react"
import { cn } from "@/lib/utils"
import { SkipIcon } from "@/components/mold/game/game-icons"

interface GameFooterProps {
  onHintRequest: () => void
  initialLockRemaining: number
  hintTimeRemaining: number
  hintUsedThisQuestion: boolean
  showHint: boolean
}

export function GameFooter({
  onHintRequest,
  initialLockRemaining,
  hintTimeRemaining,
  hintUsedThisQuestion,
  showHint,
}: GameFooterProps) {
  const { state, revealAnswer, nextQuestion } = useGameEngine()
  const { isRevealed, selectedOption, config, currentIndex, questions } = state

  const isLast = currentIndex >= questions.length - 1
  const canSubmit = selectedOption !== null && !isRevealed
  const canHint = config.hintsEnabled && !isRevealed && initialLockRemaining === 0 && !hintUsedThisQuestion && !showHint

  // ── Socratic Timer Symbols and Labels ──────────────────────────────────────
  let blockSymbol = "?"
  let subLabel = "HINT"
  let buttonTitle = "Request hint"

  if (initialLockRemaining > 0) {
    blockSymbol = `${initialLockRemaining}s`
    subLabel = "HINT"
    buttonTitle = `Hint locked for ${initialLockRemaining} seconds`
  } else if (showHint) {
    blockSymbol = `${hintTimeRemaining}s`
    subLabel = "HINT"
    buttonTitle = `Hint active: ${hintTimeRemaining} seconds remaining`
  } else if (hintUsedThisQuestion) {
    blockSymbol = "Ø"
    subLabel = "USED"
    buttonTitle = "Hint already used for this question"
  }

  return (
    <footer className="tex-surface-deep border-t-2 border-frame px-4 sm:px-6 h-24 flex items-center gap-4">
      {/* Primary CTA and Hint row — full width */}
      <div className="flex-1 flex items-center gap-3 h-12">
        {config.hintsEnabled && !isRevealed && (
          <button
            type="button"
            onClick={onHintRequest}
            disabled={!canHint}
            aria-label={buttonTitle}
            title={buttonTitle}
            className={cn(
              "h-full px-3 sm:px-4 font-mono text-xs font-bold tracking-[0.14em] uppercase rounded-sm flex items-center justify-center gap-2 shrink-0 w-28 sm:w-36 tabular-nums focus-ring",
              canHint
                ? "ink-btn bg-card hover:bg-primary hover:text-primary-foreground text-foreground cursor-pointer"
                : initialLockRemaining > 0
                  ? "border-2 border-frame/50 bg-secondary text-muted-foreground cursor-not-allowed"
                  : showHint
                    ? "ink-frame-sm bg-status-info text-status-info-foreground cursor-default"
                    : "border-2 border-border bg-secondary/60 text-muted-foreground cursor-not-allowed"
            )}
          >
            <span className="font-mono text-sm font-black leading-none">{blockSymbol}</span>
            <span className="leading-none">{subLabel}</span>
          </button>
        )}

        <div className="flex-1 h-full">
          {!isRevealed ? (
            <button
              type="button"
              onClick={revealAnswer}
              disabled={!canSubmit}
              aria-label="Submit sequence"
              title={!canSubmit ? "Select an option first (1..4 or click)" : "Submit sequence (Enter or Space)"}
              className={cn(
                "w-full h-full font-mono text-sm font-bold tracking-[0.16em] uppercase rounded-sm flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                canSubmit
                  ? "ink-btn-primary cursor-pointer"
                  : "bg-secondary text-muted-foreground border-2 border-frame/40 cursor-not-allowed"
              )}
            >
              <span>SUBMIT_SEQUENCE</span>
              {canSubmit && (
                <span className="text-xs px-1.5 py-0.5 bg-foreground text-background border border-frame rounded-sm font-mono font-bold select-none" aria-hidden="true">
                  ↵
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={nextQuestion}
              aria-label={isLast ? "View results" : "Continue session"}
              title={isLast ? "View results (Enter or Space)" : "Continue session (Enter or Space)"}
              className="w-full h-full ink-btn-primary font-mono text-sm font-bold tracking-[0.16em] uppercase animate-slide-up focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground rounded-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLast ? "VIEW_RESULTS" : "CONTINUE_SESSION"}</span>
              <span className="text-xs px-1.5 py-0.5 bg-foreground text-background border border-frame rounded-sm font-mono font-bold select-none" aria-hidden="true">
                ↵
              </span>
            </button>
          )}
        </div>
      </div>

      {/* STATUS + SKIP + DESKTOP SHORTCUT HINT */}
      <div className="flex items-center gap-4 shrink-0">
        {!isRevealed && (
          <div className="hidden lg:flex flex-col items-end" aria-live="polite" aria-atomic="true">
            <span className="font-mono text-[8px] text-muted-foreground tracking-[0.14em] uppercase font-bold">SHORTCUTS</span>
            <span className="font-mono text-[10px] text-foreground font-bold uppercase">
              {config.hintsEnabled ? "[1-4] SELECT • [H] HINT" : "[1-4] SELECT • [↵] SUBMIT"}
            </span>
          </div>
        )}
        {!isRevealed && (
          <div className="hidden md:flex flex-col items-end" aria-live="polite" aria-atomic="true">
            <span className="font-mono text-[9px] text-muted-foreground tracking-[0.14em] uppercase font-bold">STATUS</span>
            <span className="font-mono text-xs text-foreground font-bold uppercase">
              {canSubmit ? "READY_TO_SUBMIT" : "WAITING_FOR_INPUT"}
            </span>
          </div>
        )}
        {!isRevealed && (
          <button
            onClick={nextQuestion}
            type="button"
            title="Skip question (forfeit points)"
            aria-label="Skip question (forfeit points)"
            className="ink-btn flex items-center gap-2 h-12 px-4 bg-card hover:bg-secondary text-foreground font-mono text-xs font-bold tracking-[0.14em] uppercase focus-ring rounded-sm cursor-pointer"
          >
            <span aria-hidden="true" className="inline-flex">
              <SkipIcon className="w-4 h-4" />
            </span>
            SKIP
          </button>
        )}
      </div>
    </footer>
  )
}
