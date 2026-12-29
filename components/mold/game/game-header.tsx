"use client"

import * as React from "react"
import { useGameEngine } from "@/lib/game-engine"
import { useCheatSheet } from "@/lib/game/cheat-sheet-context"
import { GameProgressBar } from "@/components/mold/game/game-progress-bar"
import { GameHudMobile } from "@/components/mold/game/game-hud-mobile"
import { GameHudDesktop } from "@/components/mold/game/game-hud-desktop"

export function GameHeader({ onForfeit }: { onForfeit: () => void }) {
  const { state, accuracyPct } = useGameEngine()
  const { toggleCheatSheet } = useCheatSheet()
  const {
    mode,
    currentIndex,
    questions,
    streak,
    globalTimeRemaining,
    globalTimeLimit,
    elapsedSeconds,
    livesRemaining,
    streakShieldActive,
    streakShieldTriggeredThisQuestion,
  } = state

  const total = questions.length
  const hasAnswered = state.score + state.wrongAnswers > 0
  const aliveLives = mode === "survival" ? Math.max(0, Math.min(3, livesRemaining)) : 3
  const isTimedGlobal = globalTimeLimit > 0
  const isSurvival = mode === "survival"
  const showLives = mode === "survival" || mode === "hardcore"
  const isCritical = isTimedGlobal && globalTimeRemaining <= 30
  const isUrgent = isTimedGlobal && globalTimeRemaining <= 10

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

  const sharedHudProps = {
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
    onToggleCheatSheet: toggleCheatSheet,
    onForfeit,
  }

  return (
    <header className="tex-surface-deep border-b-2 border-frame flex flex-col">
      <GameProgressBar
        currentIndex={currentIndex}
        total={total}
        answers={state.answers ?? []}
        streak={streak}
        accuracyLabel={accuracyLabel}
        accuracyToneClass={accuracyToneClass}
      />
      <GameHudMobile {...sharedHudProps} />
      <GameHudDesktop
        {...sharedHudProps}
        mode={mode}
        difficultyLabel={state.config?.difficulty?.toUpperCase() ?? "STANDARD"}
        hasAnswered={hasAnswered}
        accuracyPct={accuracyPct}
        accuracyToneClass={accuracyToneClass}
      />
      {isUrgent && (
        <div role="alert" aria-live="assertive" className="sr-only">
          Warning: Less than 10 seconds remaining!
        </div>
      )}
    </header>
  )
}
