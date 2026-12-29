"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard, QuestionCardContext } from "@/lib/question-card-context"
import { useGameEngine } from "@/lib/game-engine"
import { calculateGrade, formatLabel, gradeColor } from "@/lib/mold-types"
import { renderMath } from "@/lib/utils/math-renderer"
import { useQuestionVisuals } from "@/components/mold/game/use-question-visuals"
import { QuestionCardMermaidDiagram } from "@/components/mold/game/question-card-visuals"
import { OptionButton } from "@/components/mold/game/question-card-option"
import { QuestionCardFooter } from "@/components/mold/game/question-card-footer"

// ─── Main Compound Component Object ──────────────────────────────────────────

export const QuestionCard = {
  Provider: QuestionCardProvider,
  Frame: QuestionCardFrame,
  Header: QuestionCardHeader,
  Counter: QuestionCardCounter,
  Telemetry: QuestionCardTelemetry,
  Specimen: QuestionCardSpecimen,
  HtmlContent: QuestionCardHtmlContent,
  MermaidDiagram: QuestionCardMermaidDiagram,
  Options: QuestionCardOptions,
  Footer: QuestionCardFooter,
}

// ─── Provider & Frame ──────────────────────────────────────────────────────────

function QuestionCardProvider({
  children,
  value,
}: {
  children: React.ReactNode
  value: import("@/lib/question-card-context").QuestionCardContextValue
}) {
  return (
    <QuestionCardContext.Provider value={value}>
      {children}
    </QuestionCardContext.Provider>
  )
}

function QuestionCardFrame({ children }: { children: React.ReactNode }) {
  const { state } = useQuestionCard()
  const streak = state.streak ?? 0

  // Dynamic archival ink top stripe for streak milestones (zero blur, zero glow)
  const isSupercharged = streak >= 10
  const isCombustion = streak >= 5 && streak < 10

  return (
    <div key={state.currentQuestion?.id} className="flex flex-col flex-1 min-h-0 animate-ink-snap w-full h-full">
      <div
        className={cn(
          "ink-frame relative bg-card flex flex-col flex-1 min-h-0 rounded-sm overflow-hidden transition-colors duration-200",
          isSupercharged
            ? "border-t-[6px] border-t-status-danger"
            : isCombustion
              ? "border-t-[6px] border-t-status-warning"
              : ""
        )}
      >
        <div className="relative z-10 flex flex-col flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 gap-4 min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── Header & Telemetry ────────────────────────────────────────────────────────

function QuestionCardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between items-start shrink-0 gap-3 pb-3 border-b-2 border-frame/20">
      {children}
    </div>
  )
}

function QuestionCardCounter() {
  const { state } = useQuestionCard()
  const { currentQuestion, currentIndex } = state
  return (
    <span className="ink-stamp inline-block bg-surface-deep text-foreground px-2.5 py-1 text-[10px] tracking-[0.14em] tabular-nums break-words max-w-full min-w-0">
      CHALLENGE_ID: {formatLabel(currentQuestion.category ?? "")} #{String(currentIndex + 1).padStart(2, "0")}
    </span>
  )
}

function QuestionCardTelemetry({
  showSkills = false,
  accuracyPct = 0,
}: {
  showSkills?: boolean
  accuracyPct?: number
}) {
  const { state } = useQuestionCard()
  const { state: gameState } = useGameEngine()
  const hasAnswered = gameState.score + gameState.wrongAnswers > 0
  const grade = hasAnswered ? calculateGrade(accuracyPct) : "—"
  void state
  return (
    <div className="inline-flex flex-col items-end shrink-0 border-2 border-frame bg-surface-deep px-2.5 py-1 rounded-sm">
      <span
        className={cn(
          "font-mono text-3xl sm:text-4xl font-black tracking-tighter leading-none block tabular-nums",
          hasAnswered ? gradeColor(grade as import("@/lib/mold-types").LetterGrade) : "text-muted-foreground"
        )}
      >
        {grade}
      </span>
      <span
        className={cn(
          "font-mono text-[9px] font-bold tracking-[0.14em] uppercase",
          hasAnswered ? "text-status-success" : "text-muted-foreground"
        )}
      >
        {showSkills ? "MASTERY_TELEMETRY" : "CURRENT_PERFORMANCE"}
      </span>
    </div>
  )
}

// ─── Specimen & Prompt Renders ──────────────────────────────────────────────────

function QuestionCardSpecimen({ children }: { children: React.ReactNode }) {
  const { state } = useQuestionCard()
  const { hasDiagram, diagramBelow } = useQuestionVisuals(state.currentQuestion)

  if (hasDiagram && !diagramBelow) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-4 lg:gap-8 flex-1 min-h-0">
        {children}
      </div>
    )
  }

  return <div className="flex flex-col gap-4 flex-1 min-h-0">{children}</div>
}

function QuestionCardHtmlContent() {
  const { state } = useQuestionCard()
  const { currentQuestion } = state
  const { hasDedicatedDiagram, parts } = useQuestionVisuals(currentQuestion)

  return (
    <div className="space-y-2 shrink-0 min-w-0">
      <h2
        dir="auto"
        className="font-serif text-xl sm:text-2xl font-bold text-foreground leading-snug tracking-tight text-pretty select-text break-words"
      >
        <span id={currentQuestion.id}>
          {hasDedicatedDiagram ? (
            <span
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(renderMath(currentQuestion.question)),
              }}
            />
          ) : (
            parts.map((part, i) =>
              part.type === "html" ? (
                <span
                  key={i}
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(renderMath(part.content)),
                  }}
                />
              ) : null
            )
          )}
        </span>
      </h2>
      <p className="font-mono text-[11px] font-bold text-muted-foreground uppercase tracking-[0.16em]">
        {currentQuestion.difficulty} &mdash; {currentQuestion.type === "TrueFalse" ? "True / False" : "MCQ"}
      </p>
    </div>
  )
}

// ─── Interactive Inputs ────────────────────────────────────────────────────────

function QuestionCardOptions({ cols = "single" }: { cols?: "single" | "split" | "auto" }) {
  const { state, actions } = useQuestionCard()
  const { currentQuestion, selectedOption, isRevealed } = state
  const { hasDiagram, diagramBelow } = useQuestionVisuals(currentQuestion)

  const computedCols = cols === "auto" ? (hasDiagram && !diagramBelow ? "split" : "single") : cols

  return (
    <div
      className={cn(
        "grid gap-3 content-start shrink-0",
        computedCols === "split" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
      )}
      role="radiogroup"
      aria-label="Answer options"
    >
      {currentQuestion.options.map((opt, idx) => {
        const isSelected = selectedOption === opt.label
        const isCorrect = opt.label === currentQuestion.answer
        const isWrong = isRevealed && isSelected && !isCorrect
        const isDimmed = isRevealed && !isCorrect && !isSelected

        return (
          <OptionButton
            key={opt.label}
            idx={idx}
            label={opt.label}
            text={opt.text}
            isSelected={isSelected}
            isRevealed={isRevealed}
            isCorrect={isCorrect}
            isWrong={isWrong}
            isDimmed={isDimmed}
            onSelect={() => actions.selectOption(opt.label)}
          />
        )
      })}
    </div>
  )
}
