"use client"

import { useGameEngine } from "@/lib/game-engine"
import { formatTime } from "@/lib/mold-types"
import * as React from "react"
import { Flame, Shield, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { BoltIcon, HeartIcon } from "@/components/mold/game/game-icons"
import { useCheatSheet } from "@/lib/game/cheat-sheet-context"

export function GameHeader({ onForfeit }: { onForfeit: () => void }) {
  const { state, accuracyPct } = useGameEngine()
  const { toggleCheatSheet } = useCheatSheet()
  const {
    mode, currentIndex, questions, streak,
    globalTimeRemaining, globalTimeLimit, elapsedSeconds, livesRemaining,
    streakShieldActive, streakShieldTriggeredThisQuestion,
  } = state

  const total = questions.length
  const hasAnswered = (state.score + state.wrongAnswers) > 0
  const aliveLives = isAliveCount(mode, livesRemaining)
  const isTimedGlobal = globalTimeLimit > 0
  const isSurvival = mode === "survival"
  const showLives = mode === "survival" || mode === "hardcore"
  const isCritical = isTimedGlobal && globalTimeRemaining <= 30
  const isUrgent = isTimedGlobal && globalTimeRemaining <= 10

  // Segmented progress bar — each segment maps to one question.
  // When there are more than 60 questions the bar would produce hairline-thin
  // blocks, so we bucket them: up to 60 segments, each covering ⌈total/60⌉
  // questions. A bucket is success if all answered correctly, danger if any wrong,
  // warning if it contains the current unanswered question, info if partially answered,
  // deep cardstock if untouched.
  const MAX_SEGMENTS = 60
  const answers = state.answers ?? []
  const segmentCount = Math.min(total, MAX_SEGMENTS)
  const bucketSize = total / segmentCount  // may be fractional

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

  const accuracyLabel = !hasAnswered
    ? "READY"
    : accuracyPct >= 80
      ? "EXCELLENT"
      : accuracyPct >= 50
        ? "AVERAGE"
        : "LOW"
  const accuracyToneClass = !hasAnswered
    ? "text-muted-foreground"
    : accuracyPct >= 80
      ? "text-status-success"
      : accuracyPct >= 50
        ? "text-status-warning"
        : "text-status-danger"

  return (
    <header className="tex-surface-deep border-b-2 border-frame flex flex-col">
      {/* ── SEGMENTED PROGRESS TRACKER (Shared across mobile and desktop) ── */}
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
              <span className={cn(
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
              )}>
                <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>STREAK ×{streak}</span>
              </span>
            )}
          </div>
          <span className={cn(
            "font-mono text-[10px] tracking-[0.16em] uppercase font-bold tabular-nums",
            accuracyToneClass
          )}>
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
                seg === "unseen" && "bg-surface-deep border border-frame/20",
              )}
            />
          ))}
        </div>
      </div>

      {/* ── RESPONSIVE HUD PANEL ── */}

      {/* ── Mobile Layout (under md) ── */}
      <div className="flex md:hidden flex-wrap items-center justify-between gap-x-1.5 gap-y-2 px-2.5 py-2.5 bg-card select-none">

        {/* Left: Streak & Lives */}
        <div className="flex items-center gap-1 flex-wrap min-w-0">
          {/* Compact Streak */}
          <div
            className={cn(
              "px-1.5 py-1 flex items-center gap-1 border-2 border-frame border-l-4 rounded-sm bg-surface-deep",
              streak >= 10 ? "border-l-status-danger" : streak >= 5 ? "border-l-status-warning" : "border-l-status-info"
            )}
          >
            <span aria-hidden="true" className="inline-flex">
              <BoltIcon className={cn(
                "w-3.5 h-3.5 shrink-0",
                streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-status-info"
              )} />
            </span>
            <span className="sr-only">Current streak: </span>
            <span className={cn(
              "font-mono text-sm font-black tabular-nums leading-none",
              streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-foreground"
            )}>{streak}</span>
          </div>

          {/* Compact Hearts (lives-enabled modes only) */}
          {showLives && (
            <div
              className="flex items-center gap-0.5"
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

          {/* Streak Shield (Mobile) */}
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

        {/* Center: Compact Static Timer */}
        <div className="flex items-center justify-center shrink-0">
          <div className={cn(
            "border-2 border-frame border-x-4 px-2 py-1 rounded-sm text-center flex items-center gap-1",
            isCritical ? "bg-status-danger text-status-danger-foreground" : "bg-surface-deep text-foreground"
          )}>
            <span className={cn(
              "font-mono text-[8px] tracking-[0.06em] uppercase font-bold",
              isCritical ? "text-status-danger-foreground" : "text-muted-foreground"
            )}>
              {isTimedGlobal ? (isCritical ? "! TIME" : "TIME") : "ELAPSED"}
            </span>
            <span className={cn(
              "font-mono text-sm font-black tabular-nums leading-none",
              isCritical ? "text-status-danger-foreground" : "text-foreground"
            )}>
              {formatTime(isTimedGlobal ? globalTimeRemaining : elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Right: Quit & Review Deck Buttons (Compact for Mobile) */}
        <div className="flex gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleCheatSheet}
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

      {/* ── Desktop Layout (md and above) ── */}
      <div className="hidden md:grid grid-cols-3 gap-4 px-6 lg:px-10 py-2.5 items-center">
        {/* Left — streak badge + accuracy + lives */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 lg:gap-x-4">
            {/* Streak badge */}
            <div className={cn(
              "ink-frame-sm bg-card px-3 py-1.5 flex items-center gap-2 border-l-4 rounded-sm",
              streak >= 10
                ? "border-l-status-danger"
                : streak >= 5
                  ? "border-l-status-warning"
                  : "border-l-status-info"
            )}>
              <span aria-hidden="true" className="inline-flex">
                <BoltIcon className={cn(
                  "w-3.5 h-3.5 shrink-0",
                  streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-status-info"
                )} />
              </span>
              <div>
                <p className="font-mono text-[8px] text-muted-foreground leading-none mb-0.5 tracking-[0.14em] uppercase font-bold">CURRENT STREAK</p>
                <p className={cn(
                  "font-mono text-base font-black tabular-nums leading-none",
                  streak >= 10 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-foreground"
                )}>{streak}</p>
              </div>
            </div>
            {/* Accuracy — sibling, not inside badge */}
            <div className="hidden md:flex flex-col">
              <p className="font-mono text-[8px] text-muted-foreground tracking-[0.14em] uppercase mb-0.5 font-bold">ACCURACY</p>
              <p className={cn("font-mono text-xs font-bold tabular-nums", accuracyToneClass)}>
                {hasAnswered ? `${accuracyPct}%` : "—"}
              </p>
            </div>
          </div>
          {/* Lives — shown only in lives-enabled modes (Survival / Hardcore) */}
          {showLives && (
            <div
              className="flex items-center gap-2"
              role="img"
              aria-label={`Lives remaining: ${aliveLives} of 3`}
            >
              <span className="font-mono text-[8px] text-muted-foreground uppercase font-bold tracking-[0.14em] mr-0.5">LIVES REMAINING:</span>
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

          {/* Streak Shield Indicator (Desktop) */}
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

        {/* Center — static readable timer */}
        <div className="flex flex-col items-center justify-center">
          {isTimedGlobal ? (
            <div className={cn(
              "ink-frame-sm border-x-4 px-4 py-1.5 sm:px-6 sm:py-2 text-center rounded-sm",
              isCritical ? "bg-status-danger text-status-danger-foreground" : "bg-card text-foreground"
            )}>
              <p className={cn(
                "font-mono text-[8px] tracking-[0.2em] uppercase mb-0.5 sm:mb-1 font-bold",
                isCritical ? "text-status-danger-foreground" : "text-muted-foreground"
              )}>
                {isCritical ? "! TIME REMAINING" : "TIME REMAINING"}
              </p>
              <p className={cn(
                "font-mono text-xl sm:text-2xl md:text-3xl font-black tabular-nums leading-none",
                isCritical ? "text-status-danger-foreground" : "text-foreground"
              )}>
                {formatTime(globalTimeRemaining)}
              </p>
            </div>
          ) : (
            <div className="ink-frame-sm bg-card text-foreground border-x-4 px-4 py-1.5 sm:px-6 sm:py-2 text-center rounded-sm">
              <p className="font-mono text-[8px] tracking-[0.2em] uppercase mb-0.5 sm:mb-1 text-muted-foreground font-bold">ELAPSED</p>
              <p className="font-mono text-xl sm:text-2xl md:text-3xl font-black tabular-nums leading-none text-foreground">
                {formatTime(elapsedSeconds)}
              </p>
            </div>
          )}
        </div>

        {/* Right — session metadata + buttons */}
        <div className="hidden md:flex flex-col items-end gap-0.5 min-w-0">
          <p className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em] font-bold">
            QUIZ MODE: {mode.toUpperCase()}
          </p>
          <p className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em] font-bold">
            DIFFICULTY: {state.config?.difficulty?.toUpperCase() ?? "STANDARD"}
          </p>
          {/* Live indicator dots */}
          <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
            <div className="w-1.5 h-1.5 bg-status-success rounded-full" />
            <div className="w-1.5 h-1.5 bg-status-success/40 rounded-full" />
            <div className="w-1.5 h-1.5 bg-status-success/40 rounded-full" />
          </div>
          {/* Review Deck & Quit Buttons */}
          <div className="md:mt-1.5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={toggleCheatSheet}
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
      {/* Screen Reader Live Region for Low Time Warning */}
      {isUrgent && (
        <div role="alert" aria-live="assertive" className="sr-only">
          Warning: Less than 10 seconds remaining!
        </div>
      )}
    </header>
  )
}

function isAliveCount(mode: string, livesRemaining: number): number {
  if (mode !== "survival") return 3
  return Math.max(0, Math.min(3, livesRemaining))
}
