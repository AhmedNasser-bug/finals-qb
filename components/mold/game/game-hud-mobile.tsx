"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatTime } from "@/lib/mold-types"
import { HeartIcon } from "@/components/mold/game/game-icons"

export interface GameHudProps {
  currentIndex: number
  total: number
  categoryLabel: string
  modeLabelText: string
  reviewCount: number
  streak: number
  showLives: boolean
  isSurvival: boolean
  aliveLives: number
  livesRemaining: number
  isTimedGlobal: boolean
  isCritical: boolean
  globalTimeRemaining: number
  elapsedSeconds: number
  perQuestionTimeRemaining: number
  showPerQuestionTimer: boolean
  onToggleCheatSheet: () => void
  onForfeit: () => void
}

export function GameHudMobile({
  currentIndex,
  total,
  categoryLabel,
  reviewCount,
  streak,
  showLives,
  isSurvival,
  aliveLives,
  livesRemaining,
  isTimedGlobal,
  isCritical,
  globalTimeRemaining,
  perQuestionTimeRemaining,
  showPerQuestionTimer,
  onToggleCheatSheet,
  onForfeit,
}: GameHudProps) {
  const showTimer = isTimedGlobal || showPerQuestionTimer
  const timerValue = isTimedGlobal
    ? formatTime(globalTimeRemaining)
    : `${Math.max(0, perQuestionTimeRemaining)}s`

  return (
    <div className="flex md:hidden items-center justify-between gap-1.5 px-2.5 pt-2 pb-1.5 select-none">
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={onForfeit}
          aria-label="Quit session"
          title="Quit session"
          className="ink-btn min-h-[44px] min-w-[44px] px-2 bg-card hover:bg-status-danger hover:text-status-danger-foreground text-foreground font-mono text-xs font-bold rounded-sm inline-flex items-center justify-center shrink-0 cursor-pointer focus-ring"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        <span className="font-mono text-xs font-bold text-foreground truncate min-w-0 tabular-nums">
          {Math.min(currentIndex + 1, Math.max(total, 1))}/{total}
          {!showLives && categoryLabel ? (
            <span className="text-muted-foreground font-semibold"> · {categoryLabel}</span>
          ) : null}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {showLives && (
          <div
            className="flex items-center gap-0.5 px-1.5 py-1 rounded-sm border border-frame bg-card"
            role="img"
            aria-label={`Lives remaining: ${aliveLives} of 3`}
          >
            {Array.from({ length: 3 }).map((_, i) => {
              const alive = isSurvival ? i < livesRemaining : i < 3
              return (
                <span key={i} aria-hidden="true" className="inline-flex">
                  <HeartIcon
                    filled={alive}
                    className={cn("w-3.5 h-3.5", alive ? "text-status-danger" : "text-muted-foreground/40")}
                  />
                </span>
              )
            })}
          </div>
        )}

        {showTimer && (
          <span
            className={cn(
              "font-mono text-xs font-bold tabular-nums px-1.5 py-1 rounded-sm border border-frame",
              isCritical ? "bg-status-danger text-status-danger-foreground" : "bg-card text-foreground"
            )}
            aria-label={isTimedGlobal ? `Time remaining ${timerValue}` : `Question timer ${timerValue}`}
          >
            {timerValue}
          </span>
        )}

        {streak > 0 && !showLives && (
          <span
            className="font-mono text-xs font-bold tabular-nums px-1.5 py-1 rounded-sm border border-frame bg-card text-foreground"
            aria-label={`Streak ${streak}`}
          >
            ×{streak}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleCheatSheet}
          aria-label={reviewCount > 0 ? `Open Review Deck (${reviewCount} cards)` : "Open Review Deck"}
          className="ink-btn min-h-[44px] min-w-[44px] px-2.5 bg-card hover:bg-secondary text-foreground font-mono text-xs font-bold rounded-sm inline-flex items-center justify-center shrink-0 cursor-pointer focus-ring whitespace-nowrap"
        >
          Review{reviewCount > 0 ? ` (${reviewCount})` : ""}
        </button>
      </div>
    </div>
  )
}
