"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard } from "@/lib/question-card-context"
import { useGameEngine } from "@/lib/game-engine"
import { renderMath } from "@/lib/utils/math-renderer"
import { LightbulbIcon } from "@/components/mold/game/game-icons"

export function QuestionCardFooter({ showHint = false }: { showHint?: boolean }) {
  const { state } = useQuestionCard()
  const { state: gameState } = useGameEngine()
  const { currentQuestion, isRevealed, hintTimeRemaining } = state
  const streak = gameState.streak
  const footerRef = React.useRef<HTMLDivElement | null>(null)

  const hasHint = showHint && !!currentQuestion.hint
  const hasExplanation = isRevealed && !!currentQuestion.explanation

  React.useEffect(() => {
    if (!hasExplanation || !footerRef.current) return
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    footerRef.current.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "nearest",
    })
  }, [hasExplanation, currentQuestion.id])

  if (!hasHint && !hasExplanation) return null

  const showCountdown = hasHint && !hasExplanation && typeof hintTimeRemaining === "number"

  return (
    <div
      ref={footerRef}
      role="region"
      aria-label={hasExplanation ? "System Explanation" : "System Hint"}
      aria-live="polite"
      className={cn(
        "ink-frame-sm bg-surface-deep border-l-[6px] rounded-sm p-4 flex items-start gap-3.5 animate-slide-up shrink-0 mt-3 min-w-0",
        hasExplanation ? "border-l-status-success" : "border-l-status-info"
      )}
    >
      <LightbulbIcon
        className={cn(
          "w-5 h-5 mt-0.5 shrink-0",
          hasExplanation ? "text-status-success" : "text-status-info"
        )}
        aria-hidden="true"
      />
      <div className="space-y-2 flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "ink-stamp px-2 py-0.5 text-[10px] leading-none",
                hasExplanation
                  ? "bg-status-success text-status-success-foreground border-status-success"
                  : "bg-status-info text-status-info-foreground border-status-info"
              )}
            >
              {hasExplanation ? "✓ SYSTEM_EXPLANATION" : "? SYSTEM_HINT"}
            </span>
            {streak >= 3 && (
              <span
                className={cn(
                  "font-mono text-[9px] font-bold uppercase tracking-[0.12em] animate-pulse tabular-nums",
                  streak >= 12
                    ? "text-status-success"
                    : streak >= 8
                      ? "text-status-danger"
                      : streak >= 5
                        ? "text-status-warning"
                        : "text-status-info"
                )}
              >
                {streak >= 12
                  ? `⚡ MASTERY ACTIVE ×${streak}`
                  : streak >= 8
                    ? `⚡ OVERCLOCK MODE ×${streak}`
                    : streak >= 5
                      ? `🔥 PRECISION BURST ×${streak}`
                      : `🔥 LOCKED IN ×${streak}`}
              </span>
            )}
          </div>
          {showCountdown && (
            <span className="font-mono text-[9px] text-status-warning font-bold tracking-[0.14em] uppercase animate-pulse tabular-nums">
              EXPIRING IN {hintTimeRemaining}S
            </span>
          )}
        </div>
        <p
          dir="auto"
          className="font-sans text-xs md:text-sm text-foreground leading-relaxed select-text font-medium break-words"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(
              renderMath(
                hasExplanation ? currentQuestion.explanation ?? "" : currentQuestion.hint ?? ""
              )
            ),
          }}
        />
      </div>
    </div>
  )
}
