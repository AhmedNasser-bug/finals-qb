"use client"

import * as React from "react"
import { useGameEngine } from "@/lib/game-engine"
import { useCheatSheet } from "@/lib/game/cheat-sheet-context"
import { formatLabel, modeLabel } from "@/lib/mold-types"
import { GameProgressBar } from "@/components/mold/game/game-progress-bar"
import { GameHudMobile } from "@/components/mold/game/game-hud-mobile"
import { GameHudDesktop } from "@/components/mold/game/game-hud-desktop"

export function GameHeader({
  onForfeit,
  streakOverride,
}: {
  onForfeit: () => void
  streakOverride?: number
}) {
  const { state, currentQuestion } = useGameEngine()
  const { toggleCheatSheet, entries } = useCheatSheet()
  const {
    mode,
    currentIndex,
    questions,
    streak,
    globalTimeRemaining,
    globalTimeLimit,
    elapsedSeconds,
    livesRemaining,
    perQuestionTimeRemaining,
    perQuestionTimeLimit,
    streakShieldActive,
    streakShieldTriggeredThisQuestion,
  } = state

  const displayStreak = typeof streakOverride === "number" ? streakOverride : streak

  const total = questions.length
  const aliveLives = mode === "survival" ? Math.max(0, Math.min(3, livesRemaining)) : 3
  const isTimedGlobal = globalTimeLimit > 0
  const isSurvival = mode === "survival"
  const showLives = mode === "survival" || mode === "hardcore"
  const showPerQuestionTimer = isSurvival && perQuestionTimeLimit > 0
  const isCritical =
    (isTimedGlobal && globalTimeRemaining <= 30) ||
    (showPerQuestionTimer && perQuestionTimeRemaining <= 5)
  const isUrgent = isTimedGlobal && globalTimeRemaining <= 10

  const categoryLabel = currentQuestion?.category ? formatLabel(currentQuestion.category) : ""

  const sharedHudProps = {
    currentIndex,
    total,
    categoryLabel,
    modeLabelText: modeLabel(mode),
    reviewCount: entries.length,
    streak: displayStreak,
    showLives,
    isSurvival,
    aliveLives,
    livesRemaining,
    isTimedGlobal,
    isCritical,
    globalTimeRemaining,
    elapsedSeconds,
    perQuestionTimeRemaining,
    showPerQuestionTimer,
    onToggleCheatSheet: toggleCheatSheet,
    onForfeit,
  }

  return (
    <header className="tex-surface-deep border-b-2 border-frame flex flex-col shrink-0">
      <GameHudMobile {...sharedHudProps} />
      <GameHudDesktop {...sharedHudProps} />
      <GameProgressBar
        currentIndex={currentIndex}
        total={total}
        answers={state.answers ?? []}
        streak={streak}
        streakShieldActive={streakShieldActive}
        streakShieldTriggeredThisQuestion={streakShieldTriggeredThisQuestion}
      />
      {isUrgent && (
        <div role="alert" aria-live="assertive" className="sr-only">
          Warning: Less than 10 seconds remaining!
        </div>
      )}
    </header>
  )
}
