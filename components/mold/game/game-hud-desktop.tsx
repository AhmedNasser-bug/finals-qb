"use client"

import * as React from "react"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatTime } from "@/lib/mold-types"
import { HeartIcon } from "@/components/mold/game/game-icons"
import type { GameHudProps } from "@/components/mold/game/game-hud-mobile"

export function GameHudDesktop({
  currentIndex,
  total,
  categoryLabel,
  modeLabelText,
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
    <div className="hidden md:flex items-center justify-between gap-4 px-6 lg:px-10 pt-2.5 pb-2">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onForfeit}
          aria-label="Quit session and view summary"
          title="Quit session"
          className="ink-btn min-h-[36px] px-3 py-1 bg-card hover:bg-status-danger hover:text-status-danger-foreground text-foreground font-mono text-xs font-bold rounded-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer focus-ring"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Quit</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-bold text-foreground tabular-nums shrink-0">
            {Math.min(currentIndex + 1, Math.max(total, 1))} / {total}
          </span>
          {categoryLabel && (
            <span className="font-mono text-xs font-semibold text-muted-foreground truncate min-w-0">
              · {categoryLabel}
            </span>
          )}
          <span className="ink-stamp bg-card text-muted-foreground border-border px-2 py-0.5 text-[10px] leading-none shrink-0">
            {modeLabelText}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {showLives && (
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-sm border border-frame bg-card"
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
          <div
            className={cn(
              "font-mono text-sm font-black tabular-nums px-2.5 py-1 rounded-sm border-2 border-frame",
              isCritical ? "bg-status-danger text-status-danger-foreground" : "bg-card text-foreground"
            )}
            aria-label={isTimedGlobal ? `Time remaining ${timerValue}` : `Question timer ${timerValue}`}
          >
            {timerValue}
          </div>
        )}

        {streak > 0 && (
          <span
            className="font-mono text-xs font-bold tabular-nums px-2.5 py-1 rounded-sm border-2 border-frame bg-card text-foreground"
            aria-label={`Current streak ${streak}`}
          >
            Streak ×{streak}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleCheatSheet}
          aria-label={reviewCount > 0 ? `Open Review Deck (${reviewCount} cards)` : "Open Review Deck"}
          title="Open Review Deck (missed and hinted cards)"
          className="ink-btn min-h-[36px] px-3 py-1 bg-card hover:bg-secondary text-foreground font-mono text-xs font-bold rounded-sm shrink-0 cursor-pointer focus-ring whitespace-nowrap"
        >
          Review{reviewCount > 0 ? ` (${reviewCount})` : ""}
        </button>
      </div>
    </div>
  )
}
