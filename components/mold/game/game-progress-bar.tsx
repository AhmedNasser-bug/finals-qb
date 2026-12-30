"use client"

import * as React from "react"
import { Shield, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"

interface GameProgressBarProps {
  currentIndex: number
  total: number
  answers: Array<boolean | undefined>
  streak: number
  streakShieldActive: boolean
  streakShieldTriggeredThisQuestion?: boolean
}

const MAX_SEGMENTS = 60
const SHIELD_TARGET = 5

export function GameProgressBar({
  currentIndex,
  total,
  answers,
  streak,
  streakShieldActive,
  streakShieldTriggeredThisQuestion,
}: GameProgressBarProps) {
  const segmentCount = Math.max(1, Math.min(total, MAX_SEGMENTS))
  const bucketSize = Math.max(total, 1) / segmentCount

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

  const shieldProgress = streakShieldActive ? SHIELD_TARGET : Math.min(SHIELD_TARGET - 1, Math.max(0, streak))
  const shieldFillPct = streakShieldActive ? 100 : (shieldProgress / SHIELD_TARGET) * 100
  const shieldLabel = streakShieldTriggeredThisQuestion
    ? "Shield used"
    : streakShieldActive
      ? "Shield ON"
      : `Shield ${shieldProgress}/${SHIELD_TARGET}`

  return (
    <div className="flex items-center gap-2.5 px-3 sm:px-6 lg:px-10 pb-2">
      <div
        className="flex flex-1 min-w-0 gap-[2px] h-2 bg-card border border-frame rounded-sm p-[1px]"
        role="progressbar"
        aria-valuenow={Math.min(currentIndex + 1, Math.max(total, 1))}
        aria-valuemin={1}
        aria-valuemax={Math.max(total, 1)}
        aria-label={`Question ${Math.min(currentIndex + 1, Math.max(total, 1))} of ${total}`}
      >
        {segments.map((seg, i) => (
          <span
            key={i}
            data-status={seg}
            aria-hidden="true"
            className={cn(
              "h-full flex-1 rounded-[1px] transition-colors",
              seg === "correct" && "bg-status-success",
              seg === "wrong" && "bg-status-danger",
              seg === "current" && "bg-primary",
              seg === "partial" && "bg-status-info",
              seg === "unseen" && "bg-surface-deep"
            )}
          />
        ))}
      </div>

      {/* Stable-width labeled Shield rail (never wraps modulo back to 20%, never blinks away) */}
      <div
        className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] sm:text-xs font-bold tabular-nums"
        role="status"
        aria-label={streakShieldActive ? "Streak shield active" : `${shieldProgress} of ${SHIELD_TARGET} toward streak shield`}
      >
        {streakShieldTriggeredThisQuestion ? (
          <ShieldAlert className="w-3.5 h-3.5 text-status-danger shrink-0" aria-hidden="true" />
        ) : (
          <Shield
            className={cn(
              "w-3.5 h-3.5 shrink-0",
              streakShieldActive ? "text-status-info" : "text-muted-foreground"
            )}
            aria-hidden="true"
          />
        )}
        <span
          className={cn(
            "whitespace-nowrap",
            streakShieldTriggeredThisQuestion
              ? "text-status-danger"
              : streakShieldActive
                ? "text-status-info"
                : "text-muted-foreground"
          )}
        >
          {shieldLabel}
        </span>
        <span
          className="hidden sm:inline-block w-10 h-2 bg-card border border-frame rounded-sm overflow-hidden"
          aria-hidden="true"
        >
          <span
            className={cn(
              "block h-full transition-all duration-300",
              streakShieldActive ? "bg-status-info" : "bg-status-warning"
            )}
            style={{ width: `${shieldFillPct}%` }}
          />
        </span>
      </div>
    </div>
  )
}
