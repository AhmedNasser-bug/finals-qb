"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard, QuestionCardContext } from "@/lib/question-card-context"
import { useGameEngine } from "@/lib/game-engine"
import { calculateAccuracy } from "@/lib/mold-types"
import { renderMath } from "@/lib/utils/math-renderer"
import { useQuestionVisuals } from "@/components/mold/game/use-question-visuals"
import { QuestionCardMermaidDiagram } from "@/components/mold/game/question-card-visuals"
import { OptionButton } from "@/components/mold/game/question-card-option"
import { QuestionCardFooter } from "@/components/mold/game/question-card-footer"
import { PaperFireIcon } from "@/components/mold/common/paper-fire-icon"
import { PaperFireSpread } from "@/components/mold/game/paper-fire-spread"
import { getPaperFireStage } from "@/lib/game/paper-fire"

const MILESTONE_STREAKS = new Set([3, 5, 8, 10])
function isMilestoneStreak(streak: number): boolean {
  return MILESTONE_STREAKS.has(streak) || (streak >= 15 && streak % 5 === 0)
}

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

  const isSupercharged = streak >= 10
  const isCombustion = streak >= 5 && streak < 10

  // Rule #28: non-scrolling outer .ink-frame shell; inner container scrolls cleanly
  return (
    <div key={state.currentQuestion?.id} className="flex flex-col flex-1 min-h-0 animate-ink-snap w-full h-full">
      <div
        className={cn(
          "ink-frame relative bg-card flex flex-col flex-1 min-h-0 rounded-sm overflow-hidden transition-colors duration-200",
          isSupercharged
            ? "border-t-[5px] border-t-status-danger"
            : isCombustion
              ? "border-t-[5px] border-t-status-warning"
              : ""
        )}
      >
        <PaperFireSpread streak={streak} />
        <div className="relative z-10 flex flex-col flex-1 overflow-y-auto p-4 sm:p-5 lg:p-7 gap-3 min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── Header & Telemetry (Reserved 28px Zero-CLS Row) ──────────────────────────

function QuestionCardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[28px] flex items-center justify-between shrink-0 gap-2">
      {children}
    </div>
  )
}

function QuestionCardCounter() {
  const { state } = useQuestionCard()
  const { currentQuestion, isRevealed, isCorrect, streak } = state
  const typeText = currentQuestion.type === "TrueFalse" ? "True / False" : "Multiple Choice"

  if (isRevealed) {
    const ok = Boolean(isCorrect)
    return (
      <span
        role="status"
        aria-live="polite"
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm border-2 font-mono text-xs font-bold leading-snug animate-ink-snap tabular-nums",
          ok
            ? "border-status-success bg-status-success/10 text-foreground"
            : "border-status-danger bg-status-danger/10 text-foreground"
        )}
      >
        <span aria-hidden="true">{ok ? "✓" : "✕"}</span>
        <span>{ok ? (streak && streak > 1 ? `Correct · ×${streak}` : "Correct") : "Not quite"}</span>
      </span>
    )
  }

  return (
    <span className="font-mono text-xs font-semibold text-muted-foreground tracking-[0.04em] truncate min-w-0">
      {currentQuestion.difficulty} · {typeText}
    </span>
  )
}

function QuestionCardTelemetry({
  showSkills = false,
  accuracyPct,
}: {
  showSkills?: boolean
  accuracyPct?: number
}) {
  const { state } = useQuestionCard()
  const { state: gameState } = useGameEngine()
  const answeredCount = gameState.score + gameState.wrongAnswers
  const streak = state.streak ?? gameState.streak
  const showMilestone = state.isRevealed && state.isCorrect && isMilestoneStreak(streak)
  void showSkills

  if (showMilestone) {
    return (
      <span className="ink-stamp inline-flex items-center gap-1 bg-primary text-primary-foreground px-2 py-0.5 text-[11px] leading-none shrink-0 animate-stamp-slam tabular-nums">
        <PaperFireIcon stage={getPaperFireStage(streak)} className="w-3.5 h-3.5" />
        <span>×{streak}</span>
      </span>
    )
  }

  // Defer accuracy until Q3 in untimed practice (reduces first-timer anxiety); Q1 otherwise
  const minAnswered = gameState.mode === "practice" ? 3 : 1
  if (answeredCount < minAnswered) return null

  const pct = typeof accuracyPct === "number" ? accuracyPct : calculateAccuracy(gameState.score, gameState.wrongAnswers)
  return (
    <span className="font-mono text-xs font-bold text-muted-foreground tabular-nums shrink-0">
      {pct}% accuracy
    </span>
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

  return <div className="flex flex-col gap-3 flex-1 min-h-0">{children}</div>
}

function QuestionCardHtmlContent() {
  const { state } = useQuestionCard()
  const { currentQuestion } = state
  const { hasDedicatedDiagram, parts } = useQuestionVisuals(currentQuestion)

  return (
    <div className="shrink-0 min-w-0">
      <h2
        dir="auto"
        className="font-serif text-lg sm:text-xl font-bold text-foreground leading-relaxed tracking-tight text-pretty select-text break-words"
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
    </div>
  )
}

// ─── Interactive Inputs ────────────────────────────────────────────────────────

function QuestionCardOptions({ cols = "single" }: { cols?: "single" | "split" | "auto" }) {
  const { state, actions } = useQuestionCard()
  const { currentQuestion, selectedOption, isRevealed } = state
  void cols

  return (
    <div
      className="flex flex-col shrink-0"
      role="radiogroup"
      aria-label="Answer options"
    >
      {currentQuestion.options.map((opt, idx) => {
        const isSelected = selectedOption === opt.label
        const isCorrect = opt.label === currentQuestion.answer
        const isWrong = isRevealed && isSelected && !isCorrect
        const isCollapsed = isRevealed && !isCorrect && !isSelected

        return (
          <div
            key={opt.label}
            className="answer-slot"
            data-collapsed={isCollapsed ? "true" : "false"}
            aria-hidden={isCollapsed || undefined}
          >
            <div className="answer-slot-inner">
              <OptionButton
                idx={idx}
                label={opt.label}
                text={opt.text}
                isSelected={isSelected}
                isRevealed={isRevealed}
                isCorrect={isCorrect}
                isWrong={isWrong}
                isDimmed={false}
                tabIndex={isCollapsed ? -1 : undefined}
                onSelect={() => actions.selectOption(opt.label)}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
