"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard } from "@/lib/question-card-context"
import { renderMath } from "@/lib/utils/math-renderer"
import { Check, X } from "lucide-react"

export interface OptionButtonProps {
  idx: number
  label: string
  text?: string
  isSelected: boolean
  isRevealed: boolean
  isCorrect: boolean
  isWrong: boolean
  isDimmed: boolean
  tabIndex?: number
  onSelect: () => void
}

const MILESTONE_STREAKS = new Set([3, 5, 8, 10])
function isMilestoneStreak(streak: number): boolean {
  return MILESTONE_STREAKS.has(streak) || (streak >= 15 && streak % 5 === 0)
}

export function OptionButton({
  idx,
  label,
  text,
  isSelected,
  isRevealed,
  isCorrect,
  isWrong,
  isDimmed,
  tabIndex,
  onSelect,
}: OptionButtonProps) {
  const { state: cardState } = useQuestionCard()
  const streak = cardState.streak ?? 0
  const checkedProps = isSelected
    ? { "aria-checked": "true" as const }
    : { "aria-checked": "false" as const }

  const ariaStatusSuffix = !isRevealed
    ? ""
    : isCorrect && isSelected
      ? ", Your answer — Correct"
      : isCorrect
        ? ", Correct answer"
        : isWrong
          ? ", Your answer — Incorrect"
          : ""

  const showMilestoneTick = isRevealed && isCorrect && isSelected && isMilestoneStreak(streak)

  return (
    <button
      type="button"
      role="radio"
      {...checkedProps}
      disabled={isRevealed}
      tabIndex={tabIndex}
      aria-label={`Option ${label}: ${text ?? label}${ariaStatusSuffix}`}
      title={`Select ${label} (Press ${idx + 1} or ${label})`}
      onClick={onSelect}
      className={cn(
        "relative flex items-center gap-3 min-h-[48px] px-3 py-2.5 sm:px-3.5 sm:py-3 text-start w-full min-w-0 shrink-0 rounded-sm border-2 transition-colors duration-150 cursor-pointer disabled:cursor-default",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        // Resting options stay calm and shadow-free; selected option lifts crisply
        !isRevealed && !isSelected && "border-border bg-card text-foreground hover:border-frame hover:bg-surface-deep/70 active:translate-y-[1px]",
        !isRevealed && isSelected && "ink-btn border-frame bg-primary/15 text-foreground",
        isRevealed && isCorrect && "border-status-success bg-status-success/10 text-foreground animate-ink-correct",
        isRevealed && isWrong && "border-status-danger bg-status-danger/10 text-foreground animate-ink-wrong",
        isDimmed && "border-border/70 bg-surface-deep/50 text-muted-foreground"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "w-7 h-7 shrink-0 rounded-sm border-2 font-mono text-xs font-bold inline-flex items-center justify-center leading-none",
          isRevealed && isCorrect && "bg-status-success text-status-success-foreground border-status-success",
          isRevealed && isWrong && "bg-status-danger text-status-danger-foreground border-status-danger",
          !isRevealed && isSelected && "bg-primary text-primary-foreground border-frame",
          !isRevealed && !isSelected && "bg-surface-deep text-foreground border-frame/70",
          isDimmed && "bg-surface-deep text-muted-foreground border-border"
        )}
      >
        {isRevealed && isCorrect ? (
          <Check className="w-4 h-4 stroke-[2.5]" />
        ) : isRevealed && isWrong ? (
          <X className="w-4 h-4 stroke-[2.5]" />
        ) : (
          label
        )}
      </span>

      <span
        dir="auto"
        className={cn(
          "font-sans text-sm leading-relaxed break-words min-w-0 flex-1",
          isRevealed && (isCorrect || isWrong) ? "font-bold text-foreground" :
            !isRevealed && isSelected ? "font-bold text-foreground" :
              isDimmed ? "font-medium text-muted-foreground" :
                "font-medium text-foreground"
        )}
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(renderMath(text ?? label)),
        }}
      />

      <span
        className="hidden sm:inline-flex font-mono text-[11px] font-bold text-muted-foreground shrink-0 select-none"
        aria-hidden="true"
      >
        [{idx + 1}]
      </span>

      {showMilestoneTick && (
        <span
          aria-hidden="true"
          className="ink-stamp absolute -top-3 end-3 bg-primary text-primary-foreground text-[10px] font-black px-2 py-0.5 animate-float-up pointer-events-none select-none z-30"
        >
          ★ ×{streak}
        </span>
      )}
    </button>
  )
}
