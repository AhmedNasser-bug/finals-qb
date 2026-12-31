"use client"

import * as React from "react"
import { FlashcardScreen } from "@/components/mold/flashcard/flashcard-screen"
import { useAchievements } from "@/lib/achievement-engine"
import { uuid } from "@/lib/crypto-utils"
import type { FullSubjectData, GameConfig, RunRecord } from "@/lib/mold-types"

export function FlashcardSession({
  config,
  subject,
  runs = [],
  onRunSaved,
  onReturnHome,
}: {
  config: GameConfig
  subject: FullSubjectData
  runs?: RunRecord[]
  onRunSaved?: (run: RunRecord) => void
  onReturnHome: () => void
}) {
  const { onFlashcardComplete } = useAchievements()
  const scopedCards = config.selectedCategory
    ? subject.flashcards.filter((c) => {
        if (c.category !== config.selectedCategory) return false
        if (config.selectedSubcategory && c.subcategory) {
          return c.subcategory === config.selectedSubcategory
        }
        return true
      })
    : subject.flashcards
  const finalCards = scopedCards.length > 0 ? scopedCards : subject.flashcards

  return (
    <FlashcardScreen
      flashcards={finalCards}
      subjectId={subject.id}
      isRoadmapLevel={Boolean(config.roadmapNodeId)}
      onComplete={(stats) => {
        const fcRun: RunRecord = {
          id: uuid(),
          subjectId: subject.id,
          date: new Date().toISOString(),
          mode: "flashcards",
          score: 100, // Honest self-rating in Flashcards always unlocks Practice Door 2
          correctAnswers: finalCards.length,
          totalQuestions: finalCards.length,
          answeredQuestions: Math.max(finalCards.length, stats.reviewedCount),
          timeTaken: stats.elapsedSeconds,
          streak: stats.cognitiveMetrics.bestStreak,
          grade: "S+",
          selectedCategory: config.selectedCategory,
          ...(config.roadmapNodeId ? { roadmapNodeId: config.roadmapNodeId } : {}),
          cognitiveMetrics: stats.cognitiveMetrics,
        }
        onRunSaved?.(fcRun)
        void onFlashcardComplete(subject.id, finalCards.length, [...runs, fcRun])
        onReturnHome()
      }}
      onReturnHome={onReturnHome}
    />
  )
}
