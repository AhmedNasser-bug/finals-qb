"use client"

import * as React from "react"
import { Flame } from "lucide-react"
import { cn } from "@/lib/utils"

interface GameProgressBarProps {
  currentIndex: number
  total: number
  answers: Array<boolean | undefined>
  streak: number
  accuracyLabel: string
  accuracyToneClass: string
}

const MAX_SEGMENTS = 60

export function GameProgressBar({
  currentIndex,
  total,
  answers,
  streak,
  accuracyLabel,
  accuracyToneClass,
}: GameProgressBarProps) {
  const segmentCount = Math.min(total, MAX_SEGMENTS)
  const bucketSize = total / segmentCount

  const segments = Array.from({ length: segmentCount }, (_, s) => {
    const startIdx = Math.round(s * bucketSize)
    const endIdx = Math.round((s + 1) * bucketSize)
    const hasCurrent = currentIndex >= startIdx && currentIndex < endIdx

    let allAnswered = startIdx < endIdx
    let anyWrong = false
    let anyAnswered = false
    let allCorrect = startIdx < endIdx

    for (let j = startIdx; j < endIdx; j++) {
      const a = answers[j]
      if (a === undefined) {
        allAnswered = false
        allCorrect = false
      } else {
        anyAnswered = true
        if (a === false) {
          anyWrong = true
          allCorrect = false
        }
      }
    }

    if (allAnswered && allCorrect) return "correct"
    if (allAnswered && anyWrong) return "wrong"
    if (hasCurrent) return "current"
    if (anyAnswered) return "partial"
    return "unseen"
  })

  return (
    <div
      className="px-4 sm:px-6 md:px-10 pt-2.5 pb-1.5 space-y-1 border-b border-border/60"
      role="progressbar"
      aria-valuenow={Math.min(currentIndex + 1, Math.max(total, 1))}
      aria-valuemin={1}
      aria-valuemax={Math.max(total, 1)}
      aria-label={`Question progress: ${currentIndex + 1} of ${total}`}
    >
      <div className="flex flex-wrap justify-between items-end gap-x-3 gap-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.16em] text-foreground uppercase font-bold tabular-nums">
            PROGRESS [{currentIndex}/{total}]{total > MAX_SEGMENTS ? ` — ${segmentCount} SEGMENTS` : ""}
          </span>
          {streak > 0 && (
            <span
              className={cn(
                "ink-stamp px-2 py-0.5 text-[9px] inline-flex items-center gap-1 tabular-nums",
                streak >= 12
                  ? "bg-status-success text-status-success-foreground"
                  : streak >= 8
                    ? "bg-status-danger text-status-danger-foreground"
                    : streak >= 5
                      ? "bg-status-warning text-status-warning-foreground"
                      : streak >= 3
                        ? "bg-status-info text-status-info-foreground"
                        : "bg-card text-foreground"
              )}
            >
              <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>STREAK ×{streak}</span>
            </span>
          )}
        </div>
        <span
          className={cn(
            "font-mono text-[10px] tracking-[0.16em] uppercase font-bold tabular-nums",
            accuracyToneClass
          )}
        >
          ACCURACY RATING: {accuracyLabel}
        </span>
      </div>
      {/* h-4 (16px) - border-2 (4px) - p-0.5 (4px) = 8px inner fill height */}
      <div className="flex w-full gap-[2px] h-4 p-0.5 bg-card border-2 border-frame rounded-sm">
        {segments.map((seg, i) => (
          <div
            key={i}
            title={`Segment ${i + 1}: ${seg.toUpperCase()}`}
            data-status={seg}
            aria-hidden="true"
            className={cn(
              "h-full flex-1 rounded-[1px] transition-colors",
              seg === "correct" && "bg-status-success",
              seg === "wrong" && "bg-status-danger",
              seg === "current" && "bg-status-warning border border-frame",
              seg === "partial" && "bg-status-info",
              seg === "unseen" && "bg-surface-deep border border-frame/20"
            )}
          />
        ))}
      </div>
    </div>
  )
}
