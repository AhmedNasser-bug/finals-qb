"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard } from "@/lib/question-card-context"
import { renderMath } from "@/lib/utils/math-renderer"
import { CheckCircleIcon, RadioIcon, XIcon } from "@/components/mold/game/game-icons"

export interface OptionButtonProps {
  idx: number
  label: string
  text?: string
  isSelected: boolean
  isRevealed: boolean
  isCorrect: boolean
  isWrong: boolean
  isDimmed: boolean
  onSelect: () => void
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
  onSelect,
}: OptionButtonProps) {
  const { state: cardState } = useQuestionCard()
  const streak = cardState.streak ?? 0
  const checkedProps = isSelected
    ? { "aria-checked": "true" as const }
    : { "aria-checked": "false" as const }

  const getFloatText = () => {
    if (streak >= 10) return `OVERDRIVE ×${streak}! ⚡`
    if (streak >= 5) return `COMBO ×${streak}! 🔥`
    return `+1 STREAK! 📈`
  }

  const ariaStatusSuffix = !isRevealed
    ? ""
    : isCorrect && isSelected
      ? ", Your answer — Correct"
      : isCorrect
        ? ", Correct answer"
        : isWrong
          ? ", Your answer — Incorrect"
          : ""

  return (
    <button
      type="button"
      role="radio"
      {...checkedProps}
      disabled={isRevealed}
      aria-label={`Option ${label}: ${text ?? label}${ariaStatusSuffix}`}
      title={`Select Option ${label} (Press ${idx + 1} or ${label})`}
      onClick={onSelect}
      className={cn(
        "relative flex items-start justify-between gap-3 p-3.5 sm:p-4 text-start w-full min-w-0 group shrink-0 cursor-pointer disabled:cursor-default",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        !isRevealed && !isSelected && "ink-btn bg-card hover:bg-secondary text-foreground border-l-4 border-l-frame",
        !isRevealed && isSelected && "ink-btn bg-primary/15 text-foreground border-l-[6px] border-l-primary",
        isRevealed && isCorrect && "bg-status-success/10 text-foreground border-2 border-status-success border-l-[6px] rounded-sm animate-ink-correct",
        isRevealed && isWrong && "bg-status-danger/10 text-foreground border-2 border-status-danger border-l-[6px] rounded-sm animate-ink-wrong",
        isDimmed && "bg-surface-deep/60 text-muted-foreground border-2 border-border rounded-sm"
      )}
    >
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "font-mono text-[10px] tracking-[0.14em] uppercase font-bold",
              !isRevealed && isSelected
                ? "text-foreground"
                : isRevealed && isCorrect
                  ? "text-status-success"
                  : isRevealed && isWrong
                    ? "text-status-danger"
                    : "text-muted-foreground"
            )}
          >
            OPTION_{String(idx + 1).padStart(2, "0")}
          </span>
          <span
            className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-surface-deep text-foreground border-2 border-frame rounded-sm select-none leading-none"
            aria-hidden="true"
          >
            [{idx + 1}]
          </span>
          {!isRevealed && isSelected && (
            <span className="ink-stamp bg-primary text-primary-foreground px-1.5 py-0.5 text-[9px] leading-none">
              → SELECTED
            </span>
          )}
          {isRevealed && isCorrect && (
            <span className="ink-stamp bg-status-success text-status-success-foreground border-status-success px-1.5 py-0.5 text-[9px] leading-none">
              ✓ CORRECT
            </span>
          )}
          {isRevealed && isWrong && (
            <span className="ink-stamp bg-status-danger text-status-danger-foreground border-status-danger px-1.5 py-0.5 text-[9px] leading-none">
              ✕ INCORRECT
            </span>
          )}
        </div>
        <span
          dir="auto"
          className={cn(
            "font-sans text-sm leading-snug break-words min-w-0",
            !isRevealed && isSelected
              ? "text-foreground font-bold"
              : isRevealed && isCorrect
                ? "text-foreground font-bold"
                : isRevealed && isWrong
                  ? "text-foreground font-bold"
                  : isDimmed
                    ? "text-muted-foreground font-medium"
                    : "text-foreground font-semibold"
          )}
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(renderMath(text ?? label)),
          }}
        />
      </div>
      <div className="ms-2 mt-0.5 shrink-0" aria-hidden="true">
        {isRevealed && isCorrect && <CheckCircleIcon className="w-5 h-5 text-status-success" />}
        {isRevealed && isWrong && <XIcon className="w-5 h-5 text-status-danger" />}
        {!isRevealed && isSelected && <CheckCircleIcon className="w-5 h-5 text-foreground" />}
        {!isRevealed && !isSelected && <RadioIcon className="w-5 h-5 text-muted-foreground" />}
      </div>
      {isRevealed && isCorrect && isSelected && (
        <span
          aria-hidden="true"
          className="ink-stamp absolute -top-4 right-10 bg-primary text-primary-foreground text-[9px] font-black px-2 py-0.5 animate-float-up pointer-events-none select-none z-30"
        >
          {getFloatText()}
        </span>
      )}
    </button>
  )
}
