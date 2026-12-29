"use client"

import * as React from "react"
import { Shield, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatTime } from "@/lib/mold-types"
import { BoltIcon, HeartIcon } from "@/components/mold/game/game-icons"
import type { GameHudProps } from "@/components/mold/game/game-hud-mobile"

interface GameHudDesktopProps extends GameHudProps {
  mode: string
  difficultyLabel: string
  hasAnswered: boolean
  accuracyPct: number
  accuracyToneClass: string
}

export function GameHudDesktop({
  mode,
  difficultyLabel,
  hasAnswered,
  accuracyPct,
  accuracyToneClass,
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
}: GameHudDesktopProps) {
  return (
    <div className="hidden md:grid grid-cols-3 gap-4 px-6 lg:px-10 py-2.5 items-center">
      <div className="flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 lg:gap-x-4">
          <div
            className={cn(
              "ink-frame-sm bg-card px-3 py-1.5 flex items-center gap-2 border-l-4 rounded-sm",
              streak >= 10
                ? "border-l-status-danger"
                : streak >= 5
                  ? "border-l-status-warning"
                  : "border-l-status-info"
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
            <div>
              <p className="font-mono text-[8px] text-muted-foreground leading-none mb-0.5 tracking-[0.14em] uppercase font-bold">
                CURRENT STREAK
              </p>
              <p
                className={cn(
                  "font-mono text-base font-black tabular-nums leading-none",
                  streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-foreground"
                )}
              >
                {streak}
              </p>
            </div>
          </div>

          <div className="hidden md:flex flex-col">
            <p className="font-mono text-[8px] text-muted-foreground tracking-[0.14em] uppercase mb-0.5 font-bold">
              ACCURACY
            </p>
            <p className={cn("font-mono text-xs font-bold tabular-nums", accuracyToneClass)}>
              {hasAnswered ? `${accuracyPct}%` : "—"}
            </p>
          </div>
        </div>

        {showLives && (
          <div className="flex items-center gap-2" role="img" aria-label={`Lives remaining: ${aliveLives} of 3`}>
            <span className="font-mono text-[8px] text-muted-foreground uppercase font-bold tracking-[0.14em] mr-0.5">
              LIVES REMAINING:
            </span>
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

        {(streakShieldActive || streakShieldTriggeredThisQuestion) && (
          <div className="flex flex-wrap items-center gap-2 mt-0.5 select-none">
            {streakShieldActive && (
              <div
                role="status"
                className="ink-stamp inline-flex items-center gap-1.5 px-2.5 py-1 bg-status-info text-status-info-foreground text-[9px]"
              >
                <Shield className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>STREAK SHIELD ACTIVE</span>
              </div>
            )}
            {streakShieldTriggeredThisQuestion && (
              <div
                role="status"
                className="ink-stamp inline-flex items-center gap-1.5 px-2.5 py-1 bg-status-danger text-status-danger-foreground text-[9px]"
              >
                <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>SHIELD SHATTERED / BRACED</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center justify-center">
        {isTimedGlobal ? (
          <div
            className={cn(
              "ink-frame-sm border-x-4 px-4 py-1.5 sm:px-6 sm:py-2 text-center rounded-sm",
              isCritical ? "bg-status-danger text-status-danger-foreground" : "bg-card text-foreground"
            )}
          >
            <p
              className={cn(
                "font-mono text-[8px] tracking-[0.2em] uppercase mb-0.5 sm:mb-1 font-bold",
                isCritical ? "text-status-danger-foreground" : "text-muted-foreground"
              )}
            >
              {isCritical ? "! TIME REMAINING" : "TIME REMAINING"}
            </p>
            <p
              className={cn(
                "font-mono text-xl sm:text-2xl md:text-3xl font-black tabular-nums leading-none",
                isCritical ? "text-status-danger-foreground" : "text-foreground"
              )}
            >
              {formatTime(globalTimeRemaining)}
            </p>
          </div>
        ) : (
          <div className="ink-frame-sm bg-card text-foreground border-x-4 px-4 py-1.5 sm:px-6 sm:py-2 text-center rounded-sm">
            <p className="font-mono text-[8px] tracking-[0.2em] uppercase mb-0.5 sm:mb-1 text-muted-foreground font-bold">
              ELAPSED
            </p>
            <p className="font-mono text-xl sm:text-2xl md:text-3xl font-black tabular-nums leading-none text-foreground">
              {formatTime(elapsedSeconds)}
            </p>
          </div>
        )}
      </div>

      <div className="hidden md:flex flex-col items-end gap-0.5 min-w-0">
        <p className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em] font-bold">
          QUIZ MODE: {mode.toUpperCase()}
        </p>
        <p className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em] font-bold">
          DIFFICULTY: {difficultyLabel}
        </p>
        <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
          <div className="w-1.5 h-1.5 bg-status-success rounded-full" />
          <div className="w-1.5 h-1.5 bg-status-success/40 rounded-full" />
          <div className="w-1.5 h-1.5 bg-status-success/40 rounded-full" />
        </div>
        <div className="md:mt-1.5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onToggleCheatSheet}
            aria-label="Toggle Review Deck terminal to inspect missed and hinted questions"
            className="ink-btn font-mono text-[10px] font-bold px-2.5 lg:px-3 py-1.5 bg-card text-foreground hover:bg-secondary uppercase tracking-[0.12em] lg:tracking-[0.14em] focus-ring min-h-[36px] shrink-0 cursor-pointer rounded-sm"
            title="Toggle Review Deck terminal to inspect missed and hinted questions (Press Esc)"
          >
            [REVIEW DECK]
          </button>
          <button
            type="button"
            onClick={onForfeit}
            aria-label="Forfeit active session and view summary results"
            title="Forfeit active session and view summary results"
            className="ink-btn font-mono text-[10px] font-bold px-2.5 lg:px-3 py-1.5 bg-card text-status-danger hover:bg-status-danger hover:text-status-danger-foreground uppercase tracking-[0.12em] lg:tracking-[0.14em] focus-ring min-h-[36px] shrink-0 cursor-pointer rounded-sm"
          >
            QUIT SESSION
          </button>
        </div>
      </div>
    </div>
  )
}
