"use client"

import * as React from "react"
import { Shield, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatTime } from "@/lib/mold-types"
import { BoltIcon, HeartIcon } from "@/components/mold/game/game-icons"

export interface GameHudProps {
  streak: number
  showLives: boolean
  isSurvival: boolean
  aliveLives: number
  livesRemaining: number
  streakShieldActive: boolean
  streakShieldTriggeredThisQuestion?: boolean
  isTimedGlobal: boolean
  isCritical: boolean
  globalTimeRemaining: number
  elapsedSeconds: number
  onToggleCheatSheet: () => void
  onForfeit: () => void
}

export function GameHudMobile({
  streak,
  showLives,
  isSurvival,
  aliveLives,
  livesRemaining,
  streakShieldActive,
  streakShieldTriggeredThisQuestion,
  isTimedGlobal,
  isCritical,
  globalTimeRemaining,
  elapsedSeconds,
  onToggleCheatSheet,
  onForfeit,
}: GameHudProps) {
  return (
    <div className="flex md:hidden flex-wrap items-center justify-between gap-x-1.5 gap-y-2 px-2.5 py-2.5 bg-card select-none">
      <div className="flex items-center gap-1 flex-wrap min-w-0">
        <div
          className={cn(
            "px-1.5 py-1 flex items-center gap-1 border-2 border-frame border-l-4 rounded-sm bg-surface-deep",
            streak >= 10 ? "border-l-status-danger" : streak >= 5 ? "border-l-status-warning" : "border-l-status-info"
          )}
        >
          <span aria-hidden="true" className="inline-flex">
            <BoltIcon
              className={cn(
                "w-3.5 h-3.5 shrink-0",
                streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-status-info"
              )}
            />
          </span>
          <span className="sr-only">Current streak: </span>
          <span
            className={cn(
              "font-mono text-sm font-black tabular-nums leading-none",
              streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-foreground"
            )}
          >
            {streak}
          </span>
        </div>

        {showLives && (
          <div className="flex items-center gap-0.5" role="img" aria-label={`Lives remaining: ${aliveLives} of 3`}>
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

        {streakShieldActive && (
          <span
            className="ink-stamp inline-flex items-center px-1 py-0.5 bg-status-info text-status-info-foreground text-[9px]"
            title="Streak Shield Active"
            role="status"
            aria-label="Streak shield active"
          >
            <Shield className="w-3 h-3 shrink-0" aria-hidden="true" />
          </span>
        )}
        {streakShieldTriggeredThisQuestion && (
          <span
            className="ink-stamp inline-flex items-center px-1 py-0.5 bg-status-danger text-status-danger-foreground text-[9px]"
            title="Shield Shattered!"
            role="status"
            aria-label="Shield shattered"
          >
            <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex items-center justify-center shrink-0">
        <div
          className={cn(
            "border-2 border-frame border-x-4 px-2 py-1 rounded-sm text-center flex items-center gap-1",
            isCritical ? "bg-status-danger text-status-danger-foreground" : "bg-surface-deep text-foreground"
          )}
        >
          <span
            className={cn(
              "font-mono text-[8px] tracking-[0.06em] uppercase font-bold",
              isCritical ? "text-status-danger-foreground" : "text-muted-foreground"
            )}
          >
            {isTimedGlobal ? (isCritical ? "! TIME" : "TIME") : "ELAPSED"}
          </span>
          <span
            className={cn(
              "font-mono text-sm font-black tabular-nums leading-none",
              isCritical ? "text-status-danger-foreground" : "text-foreground"
            )}
          >
            {formatTime(isTimedGlobal ? globalTimeRemaining : elapsedSeconds)}
          </span>
        </div>
      </div>

      <div className="flex gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleCheatSheet}
          aria-label="Open Review Deck"
          title="Open Review Deck"
          className="ink-btn px-1.5 py-1 bg-card hover:bg-secondary text-foreground font-mono text-[9px] font-bold tracking-[0.06em] uppercase rounded-sm min-h-[36px] cursor-pointer focus-ring"
        >
          [DECK]
        </button>
        <button
          type="button"
          onClick={onForfeit}
          aria-label="Quit session"
          title="Quit session"
          className="ink-btn px-2 py-1 bg-card hover:bg-status-danger hover:text-status-danger-foreground text-status-danger font-mono text-[9px] font-bold tracking-[0.06em] uppercase rounded-sm min-h-[36px] cursor-pointer focus-ring"
        >
          QUIT
        </button>
      </div>
    </div>
  )
}
