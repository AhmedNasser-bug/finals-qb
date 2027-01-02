"use client"

import { useState, useEffect, useRef } from "react"
import { BookOpen } from "lucide-react"
import { GameEngineProvider, useGameEngine } from "@/lib/game-engine"
import { useGraphics } from "@/lib/graphics/graphics-context"
import { useColorTheme } from "@/lib/themes/theme-context"
import { useStreak } from "@/lib/game/streak-context"
import { PaperBurnSecretBanner } from "@/components/mold/game/paper-fire-spread"
import {
  PAPER_FIRE_SECRET_THEME_ID,
  hasUnlockedCharcoalStreak,
  loadFireStreak,
  saveFireStreak,
} from "@/lib/game/paper-fire"
import { useAchievements } from "@/lib/achievement-engine"
import { useAchievementToast, AchievementToastContainer } from "@/components/mold/achievement/achievement-toast"
import { GameErrorBoundary } from "@/components/mold/game/game-error-boundary"
import type { Achievement, GameConfig, RunRecord, FullSubjectData, Question } from "@/lib/mold-types"
import { calculateGrade, calculateAccuracy, hasVisual } from "@/lib/mold-types"
import { GameHeader } from "@/components/mold/game/game-header"
import { GameFooter } from "@/components/mold/game/game-footer"
import { ResultsScreen } from "@/components/mold/game/results-screen"
import { FlashcardSession } from "@/components/mold/game/flashcard-session"
import {
  PracticeQuestionCard,
  SurvivalQuestionCard,
  StandardQuestionCard,
} from "@/components/mold/game/question-card-variants"
import { SurvivalStressBar } from "@/components/mold/game/survival-stress-bar"
import { useHintTimers } from "@/components/mold/game/use-hint-timers"
import { useGameKeyboard } from "@/components/mold/game/use-game-keyboard"
import { CheatSheetProvider, useCheatSheet } from "@/lib/game/cheat-sheet-context"
import { CheatSheetTerminal } from "@/components/mold/game/cheat-sheet-terminal"
import { uuid } from "@/lib/crypto-utils"
import { logger } from "@/lib/logger"
import {
  loadRetentionMap,
  saveRetentionMap,
  updateCardRetention,
} from "@/lib/telemetry/retention-kernel"
import { createInitialQuestionRetentionState } from "@/lib/game/recallability"
import { telemetryCollector } from "@/lib/telemetry/telemetry-collector"
import {
  computeRunCognitiveMetrics,
  type QuestionTimingSample,
} from "@/lib/study/cognitive-metrics"
import {
  playKeyClick,
  playCorrectChime,
  playWrongBuzzer,
  playShieldEarned,
  playShieldAbsorbed,
  playSessionComplete,
} from "@/lib/audio/sound-engine"

interface GameRunnerProps {
  config: GameConfig
  subject: FullSubjectData
  runs: RunRecord[]
  onReturnHome: () => void
  onRunComplete?: () => void
  onRunSaved?: (run: RunRecord) => void
}

/** Outermost wrapper so useAchievementToast() stays above all conditional returns. */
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

export function GameRunner({ config, subject, runs, onReturnHome, onRunComplete, onRunSaved }: GameRunnerProps) {
  const [reDrillQuestions, setReDrillQuestions] = useState<Question[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const activeQuestions = reDrillQuestions ?? subject.questions
  const activeConfig: GameConfig = reDrillQuestions
    ? { ...config, mode: "practice", questionCount: reDrillQuestions.length }
    : config

  const handleInstantRestart = () => setSessionKey((prev) => prev + 1)
  const handleReDrillMistakes = (mistakes: Question[]) => {
    setReDrillQuestions(mistakes)
    setSessionKey((prev) => prev + 1)
  }

  return (
    <ToastLayer>
      {(showUnlocks) => (
        <div className="h-screen bg-background tex-surface flex flex-col animate-fade-in">
          <GameErrorBoundary onReturnHome={onReturnHome}>
            {activeConfig.mode === "flashcards" ? (
              <FlashcardSession
                config={activeConfig}
                subject={subject}
                runs={runs}
                onRunSaved={onRunSaved}
                onReturnHome={onReturnHome}
              />
            ) : (
              <GameEngineProvider key={sessionKey} config={activeConfig} questions={activeQuestions}>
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

interface InnerProps {
  onReturnHome: () => void
  onRunComplete?: () => void
  onRunSaved?: (run: RunRecord) => void
  onInstantRestart?: () => void
  onReDrillMistakes?: (mistakes: Question[]) => void
  config: GameConfig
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
  subject,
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
  const { onGameComplete, onMidRunProgress } = useAchievements()
  const { recordSession } = useStreak()
  const { isOpen: isCheatSheetOpen, setIsOpen: setCheatSheetOpen, addEntry, toggleCheatSheet, clearEntries } = useCheatSheet()
  const { setQuizActive } = useGraphics()
  const { unlockSecretTheme, setThemeId } = useColorTheme()
  const [fireStreak, setFireStreak] = useState<number>(() =>
    typeof window !== "undefined" ? loadFireStreak() : 0
  )
  const [showCharcoalBanner, setShowCharcoalBanner] = useState(false)
  const prevRevealedIdxRef = useRef<number>(-1)

  useEffect(() => {
    setQuizActive(state.phase !== "complete")
    return () => setQuizActive(false)
  }, [state.phase, setQuizActive])

  const processedQuestionsRef = useRef<Record<number, boolean>>({})
  const completionProcessedRef = useRef(false)
  const midRunCheckedStreakRef = useRef(0)
  const questionShownAtRef = useRef<number>(Date.now())
  const firstTouchAtRef = useRef<number | null>(null)
  const lastSelectedOptRef = useRef<string | null>(null)
  const optionSwitchCountRef = useRef(0)
  const samplesRef = useRef<QuestionTimingSample[]>([])
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [autoNext, setAutoNext] = useState<boolean>(() => {
    if (typeof window === "undefined") return false
    try {
      return window.localStorage.getItem("finalist_quiz_auto_next") === "1"
    } catch {
      return false
    }
  })
  const [autoNextPending, setAutoNextPending] = useState(false)

  const cancelAutoNext = () => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current)
      autoNextTimerRef.current = null
    }
    setAutoNextPending(false)
  }

  const toggleAutoNext = () => {
    setAutoNext((prev) => {
      const next = !prev
      if (!next) cancelAutoNext()
      try {
        window.localStorage.setItem("finalist_quiz_auto_next", next ? "1" : "0")
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (isCheatSheetOpen) cancelAutoNext()
  }, [isCheatSheetOpen])

  const {
    showHint,
    setShowHint,
    initialLockRemaining,
    hintTimeRemaining,
    hintUsedThisQuestion,
    setHintUsedThisQuestion,
  } = useHintTimers(state)

  useEffect(() => {
    clearEntries()
  }, [clearEntries])

  useEffect(() => {
    if (!currentQuestion || !state.isRevealed) return
    if (processedQuestionsRef.current[state.currentIndex]) return

    const gotWrong = state.selectedOption !== currentQuestion.answer
    if (gotWrong || hintUsedThisQuestion) {
      processedQuestionsRef.current[state.currentIndex] = true
      addEntry(currentQuestion, { gotWrong, hintUsed: hintUsedThisQuestion })
    }
  }, [state.isRevealed, state.currentIndex, state.selectedOption, hintUsedThisQuestion, currentQuestion, addEntry])

  useEffect(() => {
    questionShownAtRef.current = Date.now()
    firstTouchAtRef.current = null
    lastSelectedOptRef.current = null
    optionSwitchCountRef.current = 0
  }, [state.currentIndex])

  useEffect(() => {
    if (state.currentIndex === 0 && !state.isRevealed) {
      processedQuestionsRef.current = {}
      midRunCheckedStreakRef.current = 0
      prevRevealedIdxRef.current = -1
      if (state.score === 0 && state.wrongAnswers === 0) {
        samplesRef.current = []
      }
    }
  }, [state.currentIndex, state.isRevealed, state.score, state.wrongAnswers])

  useEffect(() => {
    if (!state.isRevealed || !currentQuestion) return
    if (prevRevealedIdxRef.current === state.currentIndex) return
    prevRevealedIdxRef.current = state.currentIndex

    const isCorrectAnswer = state.selectedOption === currentQuestion.answer
    if (isCorrectAnswer) {
      setFireStreak((prev) => {
        const next = prev + 1
        saveFireStreak(next)
        if (hasUnlockedCharcoalStreak(next) && !hasUnlockedCharcoalStreak(prev)) {
          const unlocked = unlockSecretTheme(PAPER_FIRE_SECRET_THEME_ID)
          if (unlocked) setShowCharcoalBanner(true)
        }
        return next
      })
    } else if (!state.streakShieldTriggeredThisQuestion) {
      setFireStreak(0)
      saveFireStreak(0)
    }
  }, [
    state.isRevealed,
    state.currentIndex,
    state.selectedOption,
    state.streakShieldTriggeredThisQuestion,
    currentQuestion,
    unlockSecretTheme,
  ])

  useEffect(() => {
    if (!state.isRevealed || state.streak <= 0 || state.phase === "complete") return
    if (state.streak <= midRunCheckedStreakRef.current) return
    midRunCheckedStreakRef.current = state.streak
    void onMidRunProgress(state)
  }, [state, onMidRunProgress])

  // Opt-in correct-only Auto-next (never skips wrong explanations)
  useEffect(() => {
    const isCorrect = !!currentQuestion && state.selectedOption === currentQuestion.answer
    if (!autoNext || !state.isRevealed || state.phase !== "playing" || isCheatSheetOpen || !isCorrect) {
      cancelAutoNext()
      return
    }
    setAutoNextPending(true)
    autoNextTimerRef.current = setTimeout(() => {
      autoNextTimerRef.current = null
      setAutoNextPending(false)
      nextQuestion()
    }, 1100)
    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current)
        autoNextTimerRef.current = null
      }
      setAutoNextPending(false)
    }
  }, [autoNext, state.isRevealed, state.phase, state.selectedOption, state.currentIndex, isCheatSheetOpen, currentQuestion, nextQuestion])

  const handleSelectOption = (opt: string) => {
    playKeyClick()
    if (firstTouchAtRef.current === null) {
      firstTouchAtRef.current = Date.now()
    }
    if (lastSelectedOptRef.current !== null && lastSelectedOptRef.current !== opt) {
      optionSwitchCountRef.current += 1
    }
    lastSelectedOptRef.current = opt
    selectOption(opt)
  }

  const handleRevealAnswer = () => {
    const isCorrect = state.selectedOption === currentQuestion?.answer
    if (isCorrect) playCorrectChime()
    else playWrongBuzzer()

    if (currentQuestion && !state.isRevealed && state.selectedOption !== null) {
      const now = Date.now()
      const decisionMs = Math.max(0, now - questionShownAtRef.current)
      const firstTouchMs =
        firstTouchAtRef.current !== null
          ? Math.max(0, firstTouchAtRef.current - questionShownAtRef.current)
          : decisionMs
      samplesRef.current.push({
        firstTouchMs,
        decisionMs,
        switches: optionSwitchCountRef.current,
        isCorrect,
      })
      telemetryCollector.record({
        id: "",
        type: "question_answered",
        questionId: currentQuestion.id,
        subjectId: subject.id,
        category: currentQuestion.category,
        timestamp: new Date().toISOString(),
        firstTouchLatencyMs: firstTouchMs,
        totalDecisionLatencyMs: decisionMs,
        optionSwitchCount: optionSwitchCountRef.current,
        isCorrect,
        mode: state.mode,
      })
    }
    revealAnswer()
  }

  const handleNextSafe = () => {
    cancelAutoNext()
    nextQuestion()
  }

  const handleRequestHint = () => {
    if (initialLockRemaining > 0 || hintUsedThisQuestion) return
    cancelAutoNext()
    useHint()
    setShowHint(true)
    setHintUsedThisQuestion(true)
  }

  const prevShieldRef = useRef(state.streakShieldActive)
  useEffect(() => {
    if (state.streakShieldActive && !prevShieldRef.current) playShieldEarned()
    prevShieldRef.current = state.streakShieldActive
  }, [state.streakShieldActive])

  const prevShieldTriggeredRef = useRef(state.streakShieldTriggeredThisQuestion)
  useEffect(() => {
    if (state.streakShieldTriggeredThisQuestion && !prevShieldTriggeredRef.current) playShieldAbsorbed()
    prevShieldTriggeredRef.current = state.streakShieldTriggeredThisQuestion
  }, [state.streakShieldTriggeredThisQuestion])

  useGameKeyboard({
    state,
    currentQuestion,
    config,
    initialLockRemaining,
    hintUsedThisQuestion,
    showHint,
    isCheatSheetOpen,
    setCheatSheetOpen,
    onSelectOption: handleSelectOption,
    onRevealAnswer: handleRevealAnswer,
    onNextQuestion: handleNextSafe,
    onRequestHint: handleRequestHint,
    onInstantRestart,
  })

  useEffect(() => {
    if (state.phase !== "complete" || completionProcessedRef.current) return
    completionProcessedRef.current = true
    playSessionComplete()

    const accuracyPctValue = calculateAccuracy(state.score, state.wrongAnswers)
    const cognitiveMetrics = computeRunCognitiveMetrics({
      samples: samplesRef.current,
      score: state.score,
      wrongAnswers: state.wrongAnswers,
      hintsUsed: state.hintsUsedTotal,
      bestStreak: state.bestStreak,
    })
    const run: RunRecord = {
      id: uuid(),
      subjectId: subject.id,
      date: new Date().toISOString(),
      mode: state.mode,
      score: accuracyPctValue,
      correctAnswers: state.score,
      totalQuestions: state.questions.length,
      answeredQuestions: state.score + state.wrongAnswers,
      timeTaken: state.elapsedSeconds,
      streak: state.bestStreak,
      grade: calculateGrade(accuracyPctValue),
      selectedCategory: config.selectedCategory,
      ...(config.roadmapNodeId ? { roadmapNodeId: config.roadmapNodeId } : {}),
      cognitiveMetrics,
    }

    onRunSaved?.(run)
    recordSession(run)

    try {
      const retentionMap = loadRetentionMap(subject.id)
      const updatedMap = { ...retentionMap }
      let hasUpdates = false
      state.questions.forEach((q, idx) => {
        const isCorrect = state.answers[idx]
        if (isCorrect !== undefined) {
          hasUpdates = true
          const existingState = updatedMap[q.id] || createInitialQuestionRetentionState(q, subject.id)
          updatedMap[q.id] = updateCardRetention(existingState, isCorrect ? "good" : "again")
        }
      })
      if (hasUpdates) saveRetentionMap(subject.id, updatedMap)
    } catch (err) {
      logger.warn("Failed to persist question retention updates:", err)
    }

    // AchievementProvider pushes unlocks directly to root GlobalAchievementToasts
    onGameComplete(state, [...runs, run]).then(() => {
      onRunComplete?.()
    })
  }, [state, runs, subject, config.selectedCategory, config.roadmapNodeId, recordSession, onRunSaved, onGameComplete, onRunComplete])

  const charcoalBanner = showCharcoalBanner ? (
    <PaperBurnSecretBanner
      onEquip={() => {
        setThemeId(PAPER_FIRE_SECRET_THEME_ID)
        setShowCharcoalBanner(false)
      }}
      onDismiss={() => setShowCharcoalBanner(false)}
    />
  ) : null

  if (state.phase === "complete") {
    return (
      <>
        <ResultsScreen
          onReturnHome={onReturnHome}
          onPlayAgain={onInstantRestart ?? onReturnHome}
          onReDrillMistakes={onReDrillMistakes}
        />
        {charcoalBanner}
      </>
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

  const cardContextValue = {
    state: {
      currentQuestion,
      currentIndex: state.currentIndex,
      totalQuestions: state.questions.length,
      selectedOption: state.selectedOption,
      isRevealed: state.isRevealed,
      isCorrect: state.isRevealed ? state.selectedOption === currentQuestion.answer : null,
      hintUsed: showHint,
      hintTimeRemaining,
      wrongCount: state.wrongAnswers,
      globalTimeRemaining: state.globalTimeRemaining,
      elapsedSeconds: state.elapsedSeconds,
      livesRemaining: state.livesRemaining,
      perQuestionTimeRemaining: state.perQuestionTimeRemaining,
      streakShieldActive: state.streakShieldActive,
      streakShieldTriggeredThisQuestion: state.streakShieldTriggeredThisQuestion,
      streak: fireStreak,
    },
    actions: {
      selectOption: handleSelectOption,
      submitAnswer: handleRevealAnswer,
      nextQuestion: handleNextSafe,
      useHint: handleRequestHint,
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
        <GameHeader onForfeit={forfeit} streakOverride={fireStreak} />
        {config.mode === "survival" && state.perQuestionTimeLimit > 0 && (
          <SurvivalStressBar timeLimit={state.perQuestionTimeLimit} isRevealed={state.isRevealed} />
        )}
        <main className={`flex-1 flex flex-col min-h-0 w-full mx-auto px-2.5 sm:px-4 md:px-8 py-2 ${
          hasVisual(currentQuestion)
            ? "max-w-[calc(100vw-1rem)] lg:max-w-[calc(100vw-4rem)] xl:max-w-[1600px]"
            : "max-w-4xl"
        }`}>
          <CardComponent value={cardContextValue} accuracyPct={accuracyPct} showHint={showHint} />
        </main>
        <GameFooter
          onHintRequest={handleRequestHint}
          onNextOverride={handleNextSafe}
          onSkipOverride={handleNextSafe}
          initialLockRemaining={initialLockRemaining}
          hintTimeRemaining={hintTimeRemaining}
          hintUsedThisQuestion={hintUsedThisQuestion}
          showHint={showHint}
          autoNext={autoNext}
          onToggleAutoNext={toggleAutoNext}
          autoNextPending={autoNextPending}
        />
      </div>

      <div className="hidden lg:block fixed right-0 top-1/2 -translate-y-1/2 z-30">
        <button
          type="button"
          onClick={toggleCheatSheet}
          aria-label="Open Review Deck"
          title="Open Review Deck (Esc to close)"
          className="ink-frame-sm border-r-0 rounded-l-sm rounded-r-none bg-card hover:bg-primary hover:text-primary-foreground text-foreground font-mono text-[10px] font-bold py-3 px-2 transition-colors flex flex-col items-center gap-1.5 tracking-[0.08em] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-foreground group"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-110" aria-hidden="true" />
          <span className="[writing-mode:vertical-lr] tracking-[0.08em] text-[10px]">Review</span>
        </button>
      </div>

      <CheatSheetTerminal subjectId={subject.id} />
      {charcoalBanner}
    </div>
  )
}
