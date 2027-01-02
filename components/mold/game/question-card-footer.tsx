"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard } from "@/lib/question-card-context"
import { renderMath } from "@/lib/utils/math-renderer"
import { Lightbulb } from "lucide-react"

export function QuestionCardFooter({ showHint = false }: { showHint?: boolean }) {
  const { state } = useQuestionCard()
  const { currentQuestion, isRevealed, isCorrect, hintTimeRemaining } = state
  const footerRef = React.useRef<HTMLDivElement | null>(null)

  const hasHint = showHint && !isRevealed && !!currentQuestion.hint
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

  const showCountdown = hasHint && typeof hintTimeRemaining === "number"
  const toneBorder = hasExplanation
    ? isCorrect
      ? "border-s-status-success"
      : "border-s-status-danger"
    : "border-s-status-info"

  return (
    <div
      ref={footerRef}
      dir="auto"
      role="region"
      aria-label={hasExplanation ? "Explanation" : "Hint"}
      className={cn(
        "bg-surface-deep border-2 border-frame border-s-4 rounded-sm p-3.5 flex items-start gap-3 animate-slide-up shrink-0 mt-0 min-w-0",
        toneBorder
      )}
    >
      <Lightbulb
        className={cn(
          "w-4 h-4 mt-1 shrink-0",
          hasExplanation ? (isCorrect ? "text-status-success" : "text-status-danger") : "text-status-info"
        )}
        aria-hidden="true"
      />
      <div className="space-y-1 flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground">
            {hasExplanation ? "Explanation" : "Hint"}
          </span>
          {showCountdown && (
            <span className="font-mono text-xs text-status-warning font-bold tabular-nums">
              {hintTimeRemaining}s left
            </span>
          )}
        </div>
        <p
          dir="auto"
          className="font-sans text-sm text-foreground leading-relaxed select-text break-words"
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
