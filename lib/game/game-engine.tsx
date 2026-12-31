"use client"

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react"
import { calculateAccuracy } from "@/lib/mold-types"
import type {
  GameState,
  GameConfig,
  Question,
  GameModeId,
} from "@/lib/mold-types"
import { shuffle } from "@/lib/crypto-utils"
import { evaluateStreakAndShield } from "./streak-shield-logic"
import {
  sortFullRevisionQuestions,
  computeCategoryRecallabilities,
  weightedQuestionPool,
} from "./recallability"

// ─── Initial state factory ────────────────────────────────────────────────────

export function buildInitialState(config: GameConfig, questions: Question[]): GameState {
  const pool = buildQuestionPool(config, questions)

  const globalTimeLimit = getGlobalTimeLimit(config)
  const perQuestionTimeLimit = getPerQuestionTimeLimit(config)

  return {
    phase: "playing",
    mode: config.mode,
    questions: pool,
    currentIndex: 0,
    selectedOption: null,
    isRevealed: false,
    score: 0,
    streak: 0,
    bestStreak: 0,
    livesRemaining: config.mode === "survival" ? 3 : 0,
    answers: Array(pool.length).fill(undefined),
    startTime: Date.now(),
    elapsedSeconds: 0,
    perQuestionTimeLimit,
    perQuestionTimeRemaining: perQuestionTimeLimit,
    globalTimeLimit,
    globalTimeRemaining: globalTimeLimit,
    hintsUsedTotal: 0,
    wrongAnswers: 0,
    streakShieldActive: false,
    streakShieldTriggeredThisQuestion: false,
    config,
  }
}

// ─── Question pool builder ─────────────────────────────────────────────────────

const POOL_BUILDERS: Record<string, (config: GameConfig, allQuestions: Question[]) => Question[]> = {
  "full-revision": (_config, allQuestions) => {
    // Preserve category order; sort questions within each category by Bloom's taxonomy difficulty
    return sortFullRevisionQuestions(allQuestions);
  },
  "blitz": (config, allQuestions) => {
    const recallMap = computeCategoryRecallabilities(allQuestions, config.subjectId || "");
    return weightedQuestionPool(allQuestions, recallMap, config.questionCount > 0 ? config.questionCount : 20);
  },
  "hardcore": (config, allQuestions) => {
    const recallMap = computeCategoryRecallabilities(allQuestions, config.subjectId || "");
    const hard = allQuestions.filter((q) => q.difficulty === "Hard");
    const basePool = hard.length >= 5 ? hard : allQuestions;
    return weightedQuestionPool(basePool, recallMap, config.questionCount);
  },
  "practice": (config, allQuestions) => {
    if (config.roadmapNodeId) {
      let pool = config.selectedCategory && !config.questionIds?.length
        ? allQuestions.filter((q) => q.category === config.selectedCategory)
        : allQuestions;
      pool = sortFullRevisionQuestions(pool);
      if (config.questionCount > 0) {
        pool = pool.slice(0, config.questionCount);
      }
      return pool;
    }
    if (config.selectedCategory) {
      let pool = allQuestions.filter((q) => q.category === config.selectedCategory);
      pool = shuffle(pool);
      if (config.questionCount > 0) {
        pool = pool.slice(0, config.questionCount);
      }
      return pool;
    }
    const recallMap = computeCategoryRecallabilities(allQuestions, config.subjectId || "");
    return weightedQuestionPool(allQuestions, recallMap, config.questionCount);
  },
  "default": (config, allQuestions) => {
    const recallMap = computeCategoryRecallabilities(allQuestions, config.subjectId || "");
    return weightedQuestionPool(allQuestions, recallMap, config.questionCount);
  }
};

function shuffleQuestionOptions(q: Question): Question {
  if (q.type !== "MCQ" || !q.options || q.options.length <= 1) {
    return q
  }

  const correctOption = q.options.find((o) => o.label === q.answer)
  if (!correctOption) return q

  const correctText = correctOption.text
  const shuffledTexts = shuffle(q.options.map((o) => o.text))

  const labels = ["A", "B", "C", "D", "E", "F", "G"]
  let newAnswerLabel = q.answer

  const newOptions = shuffledTexts.map((text, idx) => {
    const label = labels[idx]
    if (text === correctText) {
      newAnswerLabel = label
    }
    return {
      label,
      text,
    }
  })

  return {
    ...q,
    options: newOptions,
    answer: newAnswerLabel,
  }
}

function scopeQuestionsForConfig(config: GameConfig, allQuestions: Question[]): Question[] {
  if (config.questionIds && config.questionIds.length > 0) {
    const idSet = new Set(config.questionIds)
    const matched = allQuestions.filter((q) => idSet.has(q.id))
    if (matched.length > 0) return matched
  }
  if (config.selectedSubcategory) {
    const matched = allQuestions.filter(
      (q) =>
        q.subcategory === config.selectedSubcategory &&
        (!config.selectedCategory || q.category === config.selectedCategory)
    )
    if (matched.length > 0) return matched
  }
  if (config.selectedCategory && config.mode !== "practice") {
    const matched = allQuestions.filter((q) => q.category === config.selectedCategory)
    if (matched.length > 0) return matched
  }
  return allQuestions
}

function buildQuestionPool(config: GameConfig, allQuestions: Question[]): Question[] {
  const scoped = scopeQuestionsForConfig(config, allQuestions);
  const builder = POOL_BUILDERS[config.mode] || POOL_BUILDERS["default"];
  const pool = builder(config, scoped);
  return pool.map(shuffleQuestionOptions);
}

const GLOBAL_TIME_LIMITS: Record<string, number> = {
  speedrun: 300, // 5 minutes
  blitz: 120,    // 2 minutes
  hardcore: 0,   // no global limit for hardcore
}

function getGlobalTimeLimit(config: GameConfig): number {
  if (!config.timeLimitEnabled) return 0
  return GLOBAL_TIME_LIMITS[config.mode] ?? 0
}

const PER_QUESTION_TIME_LIMITS: Record<string, number> = {
  survival: 15, // starts at 15s, decreases
  blitz: 0,     // global limit instead
}

function getPerQuestionTimeLimit(config: GameConfig): number {
  if (!config.timeLimitEnabled) return 0
  return PER_QUESTION_TIME_LIMITS[config.mode] ?? 0
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

export type Action =
  | { type: "SELECT_OPTION"; option: string }
  | { type: "REVEAL_ANSWER" }
  | { type: "NEXT_QUESTION" }
  | { type: "TICK" }                      // called every second
  | { type: "PER_QUESTION_TICK" }         // survival per-question timer
  | { type: "USE_HINT" }
  | { type: "FORFEIT" }                   // user quits early

const ACTION_HANDLERS: Record<Action["type"], (state: GameState, action: any) => GameState> = {
  SELECT_OPTION: (state, action) => {
    if (state.isRevealed || state.phase !== "playing") return state
    return { ...state, selectedOption: action.option }
  },

  REVEAL_ANSWER: (state) => {
    if (state.isRevealed || state.selectedOption === null) return state
    const current = state.questions[state.currentIndex]
    const isCorrect = state.selectedOption === current.answer

    const newScore = isCorrect ? state.score + 1 : state.score
    
    const {
      streak: newStreak,
      streakShieldActive,
      streakShieldTriggeredThisQuestion,
    } = evaluateStreakAndShield(isCorrect, state.streak, state.streakShieldActive)

    const newBestStreak = Math.max(state.bestStreak, newStreak)
    const newWrongAnswers = isCorrect ? state.wrongAnswers : state.wrongAnswers + 1

    // Survival: lose a life on wrong answer
    const livesRemaining =
      state.config.mode === "survival" && !isCorrect
        ? state.livesRemaining - 1
        : state.livesRemaining

    // Record per-question result in answers array
    const newAnswers = [...state.answers]
    newAnswers[state.currentIndex] = isCorrect

    return {
      ...state,
      isRevealed: true,
      phase: "reviewing",
      score: newScore,
      streak: newStreak,
      bestStreak: newBestStreak,
      wrongAnswers: newWrongAnswers,
      livesRemaining,
      streakShieldActive,
      streakShieldTriggeredThisQuestion,
      answers: newAnswers,
    }
  },

  NEXT_QUESTION: (state) => {
    const isLast = state.currentIndex >= state.questions.length - 1
    const outOfLives = state.config.mode === "survival" && state.livesRemaining <= 0

    if (isLast || outOfLives) {
      return { ...state, phase: "complete", isRevealed: false, selectedOption: null }
    }

    // Survival: decrease per-question time limit by 1s every 5 questions (min 5s)
    let newPerLimit = state.perQuestionTimeLimit
    if (state.config.mode === "survival" && state.perQuestionTimeLimit > 5) {
      const nextIndex = state.currentIndex + 1
      if (nextIndex % 5 === 0) newPerLimit = Math.max(5, newPerLimit - 1)
    }

    return {
      ...state,
      phase: "playing",
      currentIndex: state.currentIndex + 1,
      selectedOption: null,
      isRevealed: false,
      streakShieldTriggeredThisQuestion: false,
      perQuestionTimeLimit: newPerLimit,
      perQuestionTimeRemaining: newPerLimit,
    }
  },

  TICK: (state) => {
    const newElapsed = state.elapsedSeconds + 1

    // Global timer countdown (Speedrun / Blitz)
    if (state.globalTimeLimit > 0) {
      const newRemaining = state.globalTimeRemaining - 1
      if (newRemaining <= 0) {
        return { ...state, elapsedSeconds: newElapsed, globalTimeRemaining: 0, phase: "complete" }
      }
      return { ...state, elapsedSeconds: newElapsed, globalTimeRemaining: newRemaining }
    }

    // Not playing or no per-question limit
    if (state.phase !== "playing" || state.perQuestionTimeLimit <= 0) {
      return { ...state, elapsedSeconds: newElapsed }
    }

    // Per-question timer countdown (Survival)
    const newPerRemaining = state.perQuestionTimeRemaining - 1
    if (newPerRemaining > 0) {
      return {
        ...state,
        elapsedSeconds: newElapsed,
        perQuestionTimeRemaining: newPerRemaining,
      }
    }

    // Timer ran out! Mark incorrect, lose a life (survival), reveal answer, transition to "reviewing"
    const newWrongAnswers = state.wrongAnswers + 1

    const {
      streak: newStreak,
      streakShieldActive,
      streakShieldTriggeredThisQuestion,
    } = evaluateStreakAndShield(false, state.streak, state.streakShieldActive)

    const livesRemaining =
      state.config.mode === "survival"
        ? Math.max(0, state.livesRemaining - 1)
        : state.livesRemaining

    const newAnswers = [...state.answers]
    newAnswers[state.currentIndex] = false

    return {
      ...state,
      phase: "reviewing",
      isRevealed: true,
      elapsedSeconds: newElapsed,
      perQuestionTimeRemaining: 0,
      streak: newStreak,
      wrongAnswers: newWrongAnswers,
      livesRemaining,
      streakShieldActive,
      streakShieldTriggeredThisQuestion,
      answers: newAnswers,
    }
  },

  PER_QUESTION_TICK: (state) => {
    // Survival: forfeit current question when per-question timer hits 0
    if (state.perQuestionTimeLimit <= 0 || state.isRevealed) return state
    // This is handled by the component via elapsed tracking; reducer just accepts the reveal
    return state
  },

  USE_HINT: (state) => {
    if (!state.config.hintsEnabled) return state
    return { ...state, hintsUsedTotal: state.hintsUsedTotal + 1 }
  },

  FORFEIT: (state) => {
    return { ...state, phase: "complete" }
  },
}

export function reducer(state: GameState, action: Action): GameState {
  const handler = ACTION_HANDLERS[action.type]
  if (handler) {
    return handler(state, action)
  }
  return state
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface GameEngineContextValue {
  state: GameState
  selectOption: (option: string) => void
  revealAnswer: () => void
  nextQuestion: () => void
  useHint: () => void
  forfeit: () => void
  currentQuestion: Question | null
  accuracyPct: number
}

const GameEngineContext = createContext<GameEngineContextValue | null>(null)

export function useGameEngine(): GameEngineContextValue {
  const ctx = useContext(GameEngineContext)
  if (!ctx) throw new Error("useGameEngine must be used inside <GameEngineProvider>")
  return ctx
}

// ─── Provider ─────────────────────────────────────────────────────────────────

import { useStreak } from "./streak-context"

interface GameEngineProviderProps {
  config: GameConfig
  questions: Question[]
  children: ReactNode
}

export function GameEngineProvider({ config, questions, children }: GameEngineProviderProps) {
  const { updateQuestionStreak } = useStreak()
  const stableConfig = useRef(config).current
  const stableQuestions = useRef(questions).current

  const [state, dispatch] = useReducer(reducer, undefined, () =>
    buildInitialState(stableConfig, stableQuestions)
  )

  // Sync correctness scoring to global streak store reactively
  const prevScoreRef = useRef(0)
  const prevWrongRef = useRef(0)

  useEffect(() => {
    if (state.phase === "playing" || state.phase === "reviewing") {
      if (state.score > prevScoreRef.current) {
        updateQuestionStreak(true)
      } else if (state.wrongAnswers > prevWrongRef.current) {
        updateQuestionStreak(false)
      }
    }
    prevScoreRef.current = state.score
    prevWrongRef.current = state.wrongAnswers
  }, [state.score, state.wrongAnswers, state.phase, updateQuestionStreak])

  // Global tick (every second) — only while playing
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    if (state.phase === "playing" || state.phase === "reviewing") {
      tickRef.current = setInterval(() => dispatch({ type: "TICK" }), 1000)
    }
    return () => {
      if (tickRef.current) clearInterval(tickRef.current)
    }
  }, [state.phase])

  const selectOption = useCallback((option: string) => dispatch({ type: "SELECT_OPTION", option }), [])
  const revealAnswer  = useCallback(() => dispatch({ type: "REVEAL_ANSWER" }), [])
  const nextQuestion  = useCallback(() => dispatch({ type: "NEXT_QUESTION" }), [])
  const useHint       = useCallback(() => dispatch({ type: "USE_HINT" }), [])
  const forfeit       = useCallback(() => dispatch({ type: "FORFEIT" }), [])

  const currentQuestion = state.questions[state.currentIndex] ?? null

  const accuracyPct = calculateAccuracy(state.score, state.wrongAnswers)

  return (
    <GameEngineContext.Provider value={{
      state,
      selectOption,
      revealAnswer,
      nextQuestion,
      useHint,
      forfeit,
      currentQuestion,
      accuracyPct,
    }}>
      {children}
    </GameEngineContext.Provider>
  )
}
