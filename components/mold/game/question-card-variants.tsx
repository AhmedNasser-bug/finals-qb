"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { hasVisual } from "@/lib/mold-types"
import type { QuestionCardContextValue } from "@/lib/question-card-context"
import { QuestionCard } from "@/components/mold/game/question-card"

export interface QuestionCardVariantProps {
  value: QuestionCardContextValue
  accuracyPct: number
  showHint: boolean
}

function QuestionCardBody({
  value,
  showHint,
}: {
  value: QuestionCardContextValue
  showHint: boolean
}) {
  const hasVisualActive = hasVisual(value.state.currentQuestion)
  return (
    <div
      className={cn(
        "flex-1 min-h-0 grid gap-6",
        hasVisualActive ? "grid-cols-1 md:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"
      )}
    >
      <div className="flex flex-col flex-1 min-h-0 gap-4 justify-start">
        <QuestionCard.HtmlContent />
        {hasVisualActive && <QuestionCard.MermaidDiagram mode="below" />}
        <QuestionCard.Options cols={hasVisualActive ? "single" : "auto"} />
        <QuestionCard.Footer showHint={showHint} />
      </div>

      {hasVisualActive && (
        <div className="flex flex-col min-h-0 h-full">
          <QuestionCard.MermaidDiagram mode="side" />
        </div>
      )}
    </div>
  )
}

export function PracticeQuestionCard({ value, accuracyPct, showHint }: QuestionCardVariantProps) {
  return (
    <QuestionCard.Provider value={value}>
      <QuestionCard.Frame>
        <QuestionCard.Header>
          <QuestionCard.Counter />
          <QuestionCard.Telemetry showSkills accuracyPct={accuracyPct} />
        </QuestionCard.Header>
        <QuestionCardBody value={value} showHint={showHint} />
      </QuestionCard.Frame>
    </QuestionCard.Provider>
  )
}

export function SurvivalQuestionCard({
  value,
  showHint,
}: Omit<QuestionCardVariantProps, "accuracyPct">) {
  return (
    <QuestionCard.Provider value={value}>
      <QuestionCard.Frame>
        <QuestionCard.Header>
          <QuestionCard.Counter />
        </QuestionCard.Header>
        <QuestionCardBody value={value} showHint={showHint} />
      </QuestionCard.Frame>
    </QuestionCard.Provider>
  )
}

export function StandardQuestionCard({ value, accuracyPct, showHint }: QuestionCardVariantProps) {
  return (
    <QuestionCard.Provider value={value}>
      <QuestionCard.Frame>
        <QuestionCard.Header>
          <QuestionCard.Counter />
          <QuestionCard.Telemetry accuracyPct={accuracyPct} />
        </QuestionCard.Header>
        <QuestionCardBody value={value} showHint={showHint} />
      </QuestionCard.Frame>
    </QuestionCard.Provider>
  )
}
