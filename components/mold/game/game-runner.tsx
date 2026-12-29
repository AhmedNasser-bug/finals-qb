"use client"

import { useState, useEffect, useRef } from "react"
import { BookOpen } from "lucide-react"
import { GameEngineProvider, useGameEngine } from "@/lib/game-engine"
import { useGraphics } from "@/lib/graphics/graphics-context"
import { useStreak } from "@/lib/game/streak-context"
import { useAchievements } from "@/lib/achievement-engine"
import { useAchievementToast, AchievementToastContainer } from "@/components/mold/achievement/achievement-toast"
import { GameErrorBoundary } from "@/components/mold/game/game-error-boundary"
import type { Achievement, GameConfig, RunRecord, FullSubjectData, Question } from "@/lib/mold-types"
import { calculateGrade, calculateAccuracy, hasVisual } from "@/lib/mold-types"
import { GameHeader } from "@/components/mold/game/game-header"
import { QuestionCard } from "@/components/mold/game/question-card"
import { GameFooter } from "@/components/mold/game/game-footer"
import { ResultsScreen } from "@/components/mold/game/results-screen"
import { FlashcardScreen } from "@/components/mold/flashcard/flashcard-screen"
import { CheatSheetProvider, useCheatSheet } from "@/lib/game/cheat-sheet-context"
import { CheatSheetTerminal } from "@/components/mold/game/cheat-sheet-terminal"
import { uuid } from "@/lib/crypto-utils"
import { cn } from "@/lib/utils"
import { logger } from "@/lib/logger"
import {
  loadRetentionMap,
  saveRetentionMap,
  updateCardRetention,
} from "@/lib/telemetry/retention-kernel"
import { createInitialQuestionRetentionState } from "@/lib/game/recallability"
import {
  playKeyClick,
  playCorrectChime,
  playWrongBuzzer,
  playShieldEarned,
  playShieldAbsorbed,
  playSessionComplete,
  toggleAudioMute,
} from "@/lib/audio/sound-engine"

// ─── Props ─────────────────────────────────────────────────────────────

interface GameRunnerProps {
  config: GameConfig
  /** The active subject — provides questions and flashcards for this run. */
  subject: FullSubjectData
  /** Real persisted run history — used for achievement evaluation (Fix 1-A). */
  runs: RunRecord[]
  onReturnHome: () => void
  onRunComplete?: () => void
  /** Called with the completed RunRecord so the parent can persist it. */
  onRunSaved?: (run: RunRecord) => void
}

// ─── ToastLayer — keeps hook above all conditional renders ───────────
/**
 * Wraps children with toast state and renders the container at the bottom.
 * Extracted so the hook call is never below a conditional return.
 */
function ToastLayer({
  children,
}: {
  children: (showUnlocks: (unlocked: Achievement[]) => void) => React.ReactNode
}) {
  const { toasts, showUnlocks, dismiss } = useAchievementToast()
  return (
    <>
      {children(showUnlocks)}
      <AchievementToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  )
}

// ─── GameRunner ───────────────────────────────────────────────────────────────

export function GameRunner({ config, subject, runs, onReturnHome, onRunComplete, onRunSaved }: GameRunnerProps) {
  const [reDrillQuestions, setReDrillQuestions] = useState<Question[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const activeQuestions = reDrillQuestions ?? subject.questions
  const activeConfig: GameConfig = reDrillQuestions
    ? { ...config, mode: "practice", questionCount: reDrillQuestions.length }
    : config

  const handleInstantRestart = () => {
    setSessionKey((prev) => prev + 1)
  }

  const handleReDrillMistakes = (mistakes: Question[]) => {
    setReDrillQuestions(mistakes)
    setSessionKey((prev) => prev + 1)
  }

  return (
    <ToastLayer>
      {(showUnlocks) => (
        <div className="h-screen bg-background tex-surface flex flex-col animate-fade-in">
          {/* Error boundary wraps the engine so crashes are recoverable */}
          <GameErrorBoundary onReturnHome={onReturnHome}>
            {activeConfig.mode === "flashcards" ? (() => {
              const scopedCards = activeConfig.selectedCategory
                ? subject.flashcards.filter((c) => {
                    if (c.category !== activeConfig.selectedCategory) return false
                    if (activeConfig.selectedSubcategory && c.subcategory) {
                      return c.subcategory === activeConfig.selectedSubcategory
                    }
                    return true
                  })
                : subject.flashcards
              const finalCards = scopedCards.length > 0 ? scopedCards : subject.flashcards

              return (
                <FlashcardScreen
                  flashcards={finalCards}
                  subjectId={subject.id}
                  onComplete={() => {
                    const fcRun: RunRecord = {
                      id: uuid(),
                      subjectId: subject.id,
                      date: new Date().toISOString(),
                      mode: "flashcards",
                      score: 100,
                      correctAnswers: finalCards.length,
                      totalQuestions: finalCards.length,
                      answeredQuestions: finalCards.length,
                      timeTaken: 0,
                      streak: finalCards.length,
                      grade: "S+",
                      selectedCategory: activeConfig.selectedCategory,
                      ...(activeConfig.roadmapNodeId ? { roadmapNodeId: activeConfig.roadmapNodeId } : {}),
                    }
                    onRunSaved?.(fcRun)
                    onReturnHome()
                  }}
                  onReturnHome={onReturnHome}
                />
              )
            })() : (
              <GameEngineProvider
                key={sessionKey}
                config={activeConfig}
                questions={activeQuestions}
              >
                <CheatSheetProvider subjectId={subject.id}>
                  <GameRunnerInner
                    onReturnHome={onReturnHome}
                    onRunComplete={onRunComplete}
                    onRunSaved={onRunSaved}
                    onInstantRestart={handleInstantRestart}
                    onReDrillMistakes={handleReDrillMistakes}
                    config={activeConfig}
                    runs={runs}
                    showUnlocks={showUnlocks}
                    subject={subject}
                  />
                </CheatSheetProvider>
              </GameEngineProvider>
            )}
          </GameErrorBoundary>
        </div>
      )}
    </ToastLayer>
  )
}

// ─── Inner component (has access to useGameEngine) ────────────────────────────

interface InnerProps {
  onReturnHome: () => void
  onRunComplete?: () => void
  onRunSaved?: (run: RunRecord) => void
  onInstantRestart?: () => void
  onReDrillMistakes?: (mistakes: Question[]) => void
  config: GameConfig
  /** Real persisted run history for achievement evaluation. */
  runs: RunRecord[]
  showUnlocks: (unlocked: Achievement[]) => void
  subject: FullSubjectData
}

function GameRunnerInner({
  onReturnHome,
  onRunComplete,
  onRunSaved,
  onInstantRestart,
  onReDrillMistakes,
  config,
  runs,
  showUnlocks,
  subject
}: InnerProps) {
  const {
    state,
    forfeit,
    currentQuestion,
    selectOption,
    revealAnswer,
    nextQuestion,
    useHint,
    accuracyPct,
  } = useGameEngine()
  const { onGameComplete } = useAchievements()
  const { recordSession } = useStreak()
  const { isOpen: isCheatSheetOpen, setIsOpen: setCheatSheetOpen, addEntry, toggleCheatSheet, clearEntries } = useCheatSheet()
  const { setQuizActive } = useGraphics()

  // Keep procedural scratch canvas paused only while actively playing/reviewing (re-enable on ResultsScreen)
  useEffect(() => {
    setQuizActive(state.phase !== "complete")
    return () => setQuizActive(false)
  }, [state.phase, setQuizActive])
  
  const processedQuestionsRef = useRef<Record<number, boolean>>({})
  const [showHint, setShowHint] = useState(false)
  const [initialLockRemaining, setInitialLockRemaining] = useState(5)
  const [hintTimeRemaining, setHintTimeRemaining] = useState(10)
  const [hintUsedThisQuestion, setHintUsedThisQuestion] = useState(false)
  const completionProcessedRef = useRef(false)

  // Reset hint visibility when question advances
  const [lastIndex, setLastIndex] = useState(state.currentIndex)
  if (state.currentIndex !== lastIndex) {
    setLastIndex(state.currentIndex)
    setShowHint(false)
    setInitialLockRemaining(5)
    setHintTimeRemaining(10)
    setHintUsedThisQuestion(false)
  }

  // Clear/reset the review deck (cheat sheet) when starting a new run
  useEffect(() => {
    clearEntries()
  }, [clearEntries])

  // 1. Initial 5s lockout countdown
  useEffect(() => {
    if (state.phase !== "playing" || state.isRevealed) return

    const interval = setInterval(() => {
      setInitialLockRemaining((prev) => {
        if (prev > 0) return prev - 1
        return 0
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [state.currentIndex, state.phase, state.isRevealed])

  // 2. Active 10s display countdown
  useEffect(() => {
    if (!showHint || state.isRevealed || state.phase !== "playing") return

    const interval = setInterval(() => {
      setHintTimeRemaining((prev) => {
        if (prev > 1) return prev - 1
        // Timer expired: hide hint
        setShowHint(false)
        return 0
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [showHint, state.isRevealed, state.phase])

  // Capture wrong or hinted questions into cheat sheet upon answer reveal
  useEffect(() => {
    if (!currentQuestion || !state.isRevealed) return
    if (processedQuestionsRef.current[state.currentIndex]) return

    const isCorrect = state.selectedOption === currentQuestion.answer
    const gotWrong = !isCorrect
    const hintUsed = hintUsedThisQuestion

    if (gotWrong || hintUsed) {
      processedQuestionsRef.current[state.currentIndex] = true
      addEntry(currentQuestion, { gotWrong, hintUsed })
    }
  }, [state.isRevealed, state.currentIndex, state.selectedOption, hintUsedThisQuestion, currentQuestion, addEntry])

  // Reset processed questions when game starts or resets
  useEffect(() => {
    if (state.currentIndex === 0 && !state.isRevealed) {
      processedQuestionsRef.current = {}
    }
  }, [state.currentIndex, state.isRevealed])

  const handleSelectOption = (opt: string) => {
    playKeyClick()
    selectOption(opt)
  }

  const handleRevealAnswer = () => {
    const isCorrect = state.selectedOption === currentQuestion?.answer
    if (isCorrect) {
      playCorrectChime()
    } else {
      playWrongBuzzer()
    }
    revealAnswer()
  }

  // Audio cues for streak shield earned and absorbed
  const prevShieldRef = useRef(state.streakShieldActive)
  useEffect(() => {
    if (state.streakShieldActive && !prevShieldRef.current) {
      playShieldEarned()
    }
    prevShieldRef.current = state.streakShieldActive
  }, [state.streakShieldActive])

  const prevShieldTriggeredRef = useRef(state.streakShieldTriggeredThisQuestion)
  useEffect(() => {
    if (state.streakShieldTriggeredThisQuestion && !prevShieldTriggeredRef.current) {
      playShieldAbsorbed()
    }
    prevShieldTriggeredRef.current = state.streakShieldTriggeredThisQuestion
  }, [state.streakShieldTriggeredThisQuestion])

  // In-Game Keyboard Navigation Engine (1-4, A-D, Enter, Space, H, Escape, R, M)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return
      }

      // Escape closes the Review Deck drawer if open (never toggles it open)
      if (e.key === "Escape") {
        if (isCheatSheetOpen) {
          e.preventDefault()
          setCheatSheetOpen(false)
        }
        return
      }

      // Audio mute toggle shortcut (M / m)
      if (e.key === "m" || e.key === "M") {
        e.preventDefault()
        toggleAudioMute()
        return
      }

      // R key for rage-quit instant restart during active playing or reviewing
      if ((e.key === "r" || e.key === "R") && (state.phase === "playing" || state.phase === "reviewing")) {
        e.preventDefault()
        onInstantRestart?.()
        return
      }

      if (state.phase !== "playing" && state.phase !== "reviewing") return

      // 1. Numerical & Alphabetical Option Selection (1..4 / A..D)
      if (!state.isRevealed && currentQuestion?.options && state.phase === "playing") {
        const num = parseInt(e.key, 10)
        if (!isNaN(num) && num >= 1 && num <= currentQuestion.options.length) {
          e.preventDefault()
          handleSelectOption(currentQuestion.options[num - 1].label)
          return
        }

        const keyUpper = e.key.toUpperCase()
        const optionIndex = currentQuestion.options.findIndex((opt) => opt.label.toUpperCase() === keyUpper)
        if (optionIndex !== -1) {
          e.preventDefault()
          handleSelectOption(currentQuestion.options[optionIndex].label)
          return
        }
      }

      // 2. Submit on playing (Enter/Space) / Advance on reviewing (Enter/Space)
      if (e.key === "Enter" || e.key === " ") {
        if (!state.isRevealed && state.selectedOption !== null && state.phase === "playing") {
          e.preventDefault()
          handleRevealAnswer()
          return
        }
        if (state.isRevealed || state.phase === "reviewing") {
          e.preventDefault()
          nextQuestion()
          return
        }
      }

      // 3. Hint Shortcut (H / h)
      if ((e.key === "h" || e.key === "H") && config.hintsEnabled && !state.isRevealed && state.phase === "playing") {
        if (initialLockRemaining === 0 && !hintUsedThisQuestion && !showHint) {
          e.preventDefault()
          useHint()
          setShowHint(true)
          setHintUsedThisQuestion(true)
          return
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [
    state.phase,
    state.isRevealed,
    state.selectedOption,
    currentQuestion,
    config.hintsEnabled,
    initialLockRemaining,
    hintUsedThisQuestion,
    showHint,
    onInstantRestart,
    nextQuestion,
    useHint,
    isCheatSheetOpen,
    setCheatSheetOpen,
  ])

  // Build RunRecord and evaluate achievements exactly once when the game transitions to complete.
  useEffect(() => {
    if (state.phase === "complete" && !completionProcessedRef.current) {
      completionProcessedRef.current = true
      playSessionComplete()

      const accuracyPctValue = calculateAccuracy(state.score, state.wrongAnswers)
      const totalQuestions = state.questions.length
      const answeredQuestions = state.score + state.wrongAnswers
      const run: RunRecord = {
        id: uuid(),
        subjectId: subject.id,
        date: new Date().toISOString(),
        mode: state.mode,
        score: accuracyPctValue,
        correctAnswers: state.score,
        totalQuestions,
        answeredQuestions,
        timeTaken: state.elapsedSeconds,
        streak: state.bestStreak,
        grade: calculateGrade(accuracyPctValue),
        selectedCategory: config.selectedCategory,
        ...(config.roadmapNodeId ? { roadmapNodeId: config.roadmapNodeId } : {}),
      }

      onRunSaved?.(run)
      recordSession(run)

      // Update question-level SM-2 retention for answered questions
      try {
        const retentionMap = loadRetentionMap(subject.id)
        const updatedMap = { ...retentionMap }
        let hasUpdates = false
        state.questions.forEach((q, idx) => {
          const isCorrect = state.answers[idx]
          if (isCorrect !== undefined) {
            hasUpdates = true
            const existingState =
              updatedMap[q.id] || createInitialQuestionRetentionState(q, subject.id)
            updatedMap[q.id] = updateCardRetention(
              existingState,
              isCorrect ? "good" : "again"
            )
          }
        })
        if (hasUpdates) {
          saveRetentionMap(subject.id, updatedMap)
        }
      } catch (err) {
        logger.warn("Failed to persist question retention updates:", err)
      }

      // Evaluate achievements using full history (including the current run)
      onGameComplete(state, [...runs, run]).then((unlocked) => {
        if (unlocked.length > 0) showUnlocks(unlocked)
        onRunComplete?.()
      })
    }
  }, [state, runs, subject, onRunSaved, onGameComplete, showUnlocks, onRunComplete])

  if (state.phase === "complete") {
    return (
      <ResultsScreen
        onReturnHome={onReturnHome}
        onPlayAgain={onInstantRestart ?? onReturnHome}
        onReDrillMistakes={onReDrillMistakes}
      />
    )
  }

  if (!currentQuestion) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="ink-frame bg-card px-6 py-5 text-center space-y-2 rounded-sm" role="status">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-status-warning">
            EMPTY QUESTION BANK
          </p>
          <p className="text-sm font-sans text-foreground">
            No questions available for this configuration.
          </p>
        </div>
      </div>
    )
  }

  const isCorrect = state.isRevealed
    ? state.selectedOption === currentQuestion.answer
    : null

  const cardContextValue = {
    state: {
      currentQuestion,
      currentIndex: state.currentIndex,
      totalQuestions: state.questions.length,
      selectedOption: state.selectedOption,
      isRevealed: state.isRevealed,
      isCorrect,
      hintUsed: showHint,
      hintTimeRemaining,
      wrongCount: state.wrongAnswers,
      globalTimeRemaining: state.globalTimeRemaining,
      elapsedSeconds: state.elapsedSeconds,
      livesRemaining: state.livesRemaining,
      perQuestionTimeRemaining: state.perQuestionTimeRemaining,
      streakShieldActive: state.streakShieldActive,
      streakShieldTriggeredThisQuestion: state.streakShieldTriggeredThisQuestion,
      streak: state.streak,
    },
    actions: {
      selectOption: handleSelectOption,
      submitAnswer: handleRevealAnswer,
      nextQuestion,
      useHint: () => {
        if (initialLockRemaining > 0 || hintUsedThisQuestion) return
        useHint()
        setShowHint(true)
        setHintUsedThisQuestion(true)
      },
      forfeitSession: forfeit,
    },
  }

  const CardComponent =
    config.mode === "practice" ? PracticeQuestionCard :
    config.mode === "survival" ? SurvivalQuestionCard :
    StandardQuestionCard

  return (
    <div className="flex flex-1 overflow-hidden relative w-full h-full">
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <GameHeader onForfeit={forfeit} />

        {/* Survival per-question stress bar */}
        {config.mode === "survival" && state.perQuestionTimeLimit > 0 && (
          <SurvivalStressBar
            timeLimit={state.perQuestionTimeLimit}
            isRevealed={state.isRevealed}
          />
        )}

        <main className={`flex-1 flex flex-col min-h-0 w-full mx-auto px-4 md:px-8 py-2 ${
          hasVisual(currentQuestion)
            ? "max-w-[calc(100vw-2rem)] lg:max-w-[calc(100vw-4rem)] xl:max-w-[1600px]"
            : "max-w-4xl"
        }`}>
          <CardComponent
            value={cardContextValue}
            accuracyPct={accuracyPct}
            showHint={showHint}
          />
        </main>

        <GameFooter
          onHintRequest={() => {
            if (initialLockRemaining > 0 || hintUsedThisQuestion) return
            useHint()
            setShowHint(true)
            setHintUsedThisQuestion(true)
          }}
          initialLockRemaining={initialLockRemaining}
          hintTimeRemaining={hintTimeRemaining}
          hintUsedThisQuestion={hintUsedThisQuestion}
          showHint={showHint}
        />
      </div>

      {/* Floating Review Deck toggle button on the right edge (desktop only; mobile uses header [DECK]) */}
      <div className="hidden md:block fixed right-0 top-1/2 -translate-y-1/2 z-30">
        <button
          type="button"
          onClick={toggleCheatSheet}
          aria-label="Open Review Deck"
          title="Open Review Deck (Ctrl + `)"
          className="ink-frame-sm border-r-0 rounded-l-sm rounded-r-none bg-card hover:bg-primary hover:text-primary-foreground text-foreground font-mono text-[10px] font-bold py-3 px-2 transition-colors flex flex-col items-center gap-1.5 uppercase tracking-[0.14em] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-foreground group"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-110" aria-hidden="true" />
          <span className="[writing-mode:vertical-lr] tracking-[0.14em] text-[9px]">REVIEW DECK</span>
        </button>
      </div>

      {/* Side Terminal Drawer */}
      <CheatSheetTerminal subjectId={subject.id} />
    </div>
  )
}

// ─── Composed Screen Card Variants ───────────────────────────────────────────

interface QuestionCardVariantProps {
  value: import("@/lib/question-card-context").QuestionCardContextValue
  accuracyPct: number
  showHint: boolean
}

function PracticeQuestionCard({ value, accuracyPct, showHint }: QuestionCardVariantProps) {
  const hasVisualActive = hasVisual(value.state.currentQuestion)
  return (
    <QuestionCard.Provider value={value}>
      <QuestionCard.Frame>
        <QuestionCard.Header>
          <QuestionCard.Counter />
          <QuestionCard.Telemetry showSkills accuracyPct={accuracyPct} />
        </QuestionCard.Header>

        <div className={cn(
          "flex-1 min-h-0 grid gap-6",
          hasVisualActive ? "grid-cols-1 md:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"
        )}>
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
      </QuestionCard.Frame>
    </QuestionCard.Provider>
  )
}

function SurvivalQuestionCard({ value, showHint }: Omit<QuestionCardVariantProps, "accuracyPct">) {
  const hasVisualActive = hasVisual(value.state.currentQuestion)
  return (
    <QuestionCard.Provider value={value}>
      <QuestionCard.Frame>
        <QuestionCard.Header>
          <QuestionCard.Counter />
        </QuestionCard.Header>

        <div className={cn(
          "flex-1 min-h-0 grid gap-6",
          hasVisualActive ? "grid-cols-1 md:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"
        )}>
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
      </QuestionCard.Frame>
    </QuestionCard.Provider>
  )
}

function StandardQuestionCard({ value, accuracyPct, showHint }: QuestionCardVariantProps) {
  const hasVisualActive = hasVisual(value.state.currentQuestion)
  return (
    <QuestionCard.Provider value={value}>
      <QuestionCard.Frame>
        <QuestionCard.Header>
          <QuestionCard.Counter />
          <QuestionCard.Telemetry accuracyPct={accuracyPct} />
        </QuestionCard.Header>

        <div className={cn(
          "flex-1 min-h-0 grid gap-6",
          hasVisualActive ? "grid-cols-1 md:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"
        )}>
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
      </QuestionCard.Frame>
    </QuestionCard.Provider>
  )
}

// ─── Survival stress bar ──────────────────────────────────────────────────────

function SurvivalStressBar({
  timeLimit,
  isRevealed,
}: {
  timeLimit: number
  isRevealed: boolean
}) {
  return (
    <div className="h-2.5 bg-surface-deep border-b-2 border-frame w-full overflow-hidden" aria-hidden="true">
      {/* h-2.5 (10px) - border-b-2 (2px) = 8px inner fill height */}
      <style>{`
        .survival-stress-fill {
          width: 100%;
          ${!isRevealed ? `animation: drain ${timeLimit}s linear forwards;` : ""}
        }
      `}</style>
      <div
        key={`${timeLimit}-${isRevealed}`}
        className="h-full bg-status-danger survival-stress-fill"
      />
      <style>{`@keyframes drain { from { width: 100%; } to { width: 0%; } }`}</style>
    </div>
  )
}
