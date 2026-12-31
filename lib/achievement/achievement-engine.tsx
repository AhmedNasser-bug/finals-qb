"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react"
import type {
  Achievement,
  AchievementCondition,
  FullSubjectData,
  GameModeId,
  GameState,
  RunRecord,
} from "@/lib/mold-types"
import {
  checkNewUnlocks,
  evaluateMidRunUnlocks,
  loadConditionsFromSubject,
} from "./achievement-logic"
import { mergeSubjectWithDefaults } from "./achievement-defaults"
import { resolveStudyCohort } from "@/lib/study/study-cohort"
import { trackStudyEvent } from "@/lib/study/study-client"

// Re-export logic for backward compatibility
export {
  evaluateCondition,
  evaluateMidRunUnlocks,
  getNextSecretTeaser,
  checkNewUnlocks,
  loadConditionsFromSubject,
  ACHIEVEMENT_CONDITIONS,
} from "./achievement-logic"

import {
  getSubjectStorageKey,
  ACHIEVEMENTS_STORAGE_KEY,
  useSafeAuth,
} from "@/lib/user-storage"

// ─── Persistence helpers (localStorage, namespaced by subjectId and userId) ────

export async function loadSubjectAchievements(
  subjectId: string,
  userId?: string | null
): Promise<Achievement[]> {
  if (typeof window === "undefined" && typeof (globalThis as any).localStorage === "undefined") {
    return []
  }
  try {
    const key = getSubjectStorageKey(ACHIEVEMENTS_STORAGE_KEY, subjectId, userId)
    const raw = localStorage.getItem(key)
    if (raw) {
      return JSON.parse(raw) as Achievement[]
    }

    // Transparent legacy migration fallback: check unscoped achievements
    const legacyKey = getSubjectStorageKey(ACHIEVEMENTS_STORAGE_KEY, null, userId)
    const legacyRaw = localStorage.getItem(legacyKey)
    if (!legacyRaw || subjectId !== "theory-of-computation") {
      return []
    }

    try {
      const legacy = JSON.parse(legacyRaw) as Achievement[]
      if (Array.isArray(legacy) && legacy.length > 0) {
        await saveSubjectAchievements(legacy, subjectId, userId)
        return legacy
      }
    } catch {
      // ignore legacy parsing error
    }

    return []
  } catch {
    return []
  }
}

export async function saveSubjectAchievements(
  achievements: Achievement[],
  subjectId: string,
  userId?: string | null
): Promise<void> {
  if (typeof window === "undefined" && typeof (globalThis as any).localStorage === "undefined") {
    return
  }
  try {
    const key = getSubjectStorageKey(ACHIEVEMENTS_STORAGE_KEY, subjectId, userId)
    localStorage.setItem(key, JSON.stringify(achievements))
  } catch {
    // quota exceeded — silently ignore in demo; surface in prod via telemetry
  }
}

// ─── Toast Queue & Telemetry ──────────────────────────────────────────────────

export interface AchievementToastItem {
  id: string
  achievement: Achievement
}

function emitUnlockTelemetry(
  unlocked: Achievement[],
  subjectId: string,
  mode?: GameModeId
) {
  if (typeof window === "undefined" || unlocked.length === 0) return
  const cohort = resolveStudyCohort(window.location.search)
  for (const a of unlocked) {
    trackStudyEvent({
      subjectId,
      cohort,
      eventType: "achievement_unlocked",
      achievementId: a.id,
      isSecret: Boolean(a.secret),
      ...(mode ? { mode } : {}),
    })
  }
}

function createFlashcardCompletionState(subjectId: string, cardCount: number): GameState {
  return {
    phase: "complete",
    mode: "flashcards",
    questions: [],
    currentIndex: cardCount,
    selectedOption: null,
    isRevealed: true,
    score: cardCount,
    // Keep quiz streak zero so flipping flashcards never awards challenge streak trophies
    streak: 0,
    bestStreak: 0,
    wrongAnswers: 0,
    answers: [],
    livesRemaining: 0,
    startTime: Date.now(),
    elapsedSeconds: 0,
    perQuestionTimeLimit: 0,
    perQuestionTimeRemaining: 0,
    globalTimeLimit: 0,
    globalTimeRemaining: 0,
    hintsUsedTotal: 0,
    streakShieldActive: false,
    config: {
      mode: "flashcards",
      timeLimitEnabled: false,
      hintsEnabled: false,
      questionCount: cardCount,
      selectedCategory: null,
      subjectId,
    },
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AchievementContextValue {
  achievements: Achievement[]
  toasts: AchievementToastItem[]
  dismissToast: (id: string) => void
  /** Call when a subject is loaded to seed/merge its achievement definitions. */
  syncSubjectAchievements: (subject: FullSubjectData) => Promise<void>
  /** Call after a game completes to evaluate + persist any new unlocks */
  onGameComplete: (state: GameState, allRuns: RunRecord[]) => Promise<Achievement[]>
  /** Call mid-run on streak progression to trigger immediate streak unlocks */
  onMidRunProgress: (state: GameState) => Promise<Achievement[]>
  /** Call when a flashcard recall session finishes */
  onFlashcardComplete: (
    subjectId: string,
    cardCount: number,
    allRuns: RunRecord[]
  ) => Promise<Achievement[]>
  /** Reset all achievements for current subject to locked (dev/debug use only) */
  reset: () => Promise<void>
}

const AchievementContext = createContext<AchievementContextValue | null>(null)

export function useAchievements(): AchievementContextValue {
  const ctx = useContext(AchievementContext)
  if (!ctx) throw new Error("useAchievements must be used inside <AchievementProvider>")
  return ctx
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AchievementProvider({ children }: { children: ReactNode }) {
  const { userId } = useSafeAuth()
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [toasts, setToasts] = useState<AchievementToastItem[]>([])
  const conditionsRef = useRef<Record<string, AchievementCondition>>({})
  const activeSubjectIdRef = useRef<string>("theory-of-computation")

  const pushToasts = useCallback((unlocked: Achievement[]) => {
    if (unlocked.length === 0) return
    const now = Date.now()
    const items: AchievementToastItem[] = unlocked.map((a, idx) => ({
      id: `${a.id}-${now}-${idx}`,
      achievement: a,
    }))
    setToasts((prev) => [...prev, ...items])
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Reload achievements when user session changes
  useEffect(() => {
    loadSubjectAchievements(activeSubjectIdRef.current, userId).then((loaded) => {
      if (loaded.length > 0) {
        setAchievements(loaded)
      }
    })
  }, [userId])

  const persistAndNotify = useCallback(
    async (
      activeSubjectId: string,
      current: Achievement[],
      newIds: string[],
      mode?: GameModeId
    ): Promise<Achievement[]> => {
      if (newIds.length === 0) return []

      const now = new Date().toISOString()
      const newIdsSet = new Set(newIds)
      const updated = current.map((a) =>
        newIdsSet.has(a.id) ? { ...a, unlockedAt: now } : a
      )

      await saveSubjectAchievements(updated, activeSubjectId, userId)

      if (activeSubjectIdRef.current === activeSubjectId) {
        const updatedMap = new Map(updated.map((u) => [u.id, u]))
        setAchievements((prev) =>
          prev.length === 0
            ? updated
            : prev.map((a) => {
                const match = updatedMap.get(a.id)
                return match ? { ...a, unlockedAt: match.unlockedAt } : a
              })
        )
      }

      const unlocked = updated.filter((a) => newIdsSet.has(a.id))
      pushToasts(unlocked)
      emitUnlockTelemetry(unlocked, activeSubjectId, mode)
      return unlocked
    },
    [pushToasts, userId]
  )

  /**
   * Sync the active subject's achievement definitions strictly into that subject's storage namespace.
   * Merges default baseline achievements (if empty) and secret challenges (if none present).
   */
  const syncSubjectAchievements = useCallback(
    async (subject: FullSubjectData): Promise<void> => {
      activeSubjectIdRef.current = subject.id

      const mergedDefs = mergeSubjectWithDefaults(subject)
      const subjectConditions = loadConditionsFromSubject({
        ...subject,
        achievements: mergedDefs,
      })
      conditionsRef.current = subjectConditions

      const stored = await loadSubjectAchievements(subject.id, userId)
      const storedMap = new Map(stored.map((a) => [a.id, a]))

      const subjectAchievements: Achievement[] = mergedDefs.map((raw) => ({
        id: raw.id,
        title: raw.title,
        description: raw.description,
        icon: raw.icon,
        unlockedAt: storedMap.get(raw.id)?.unlockedAt ?? null,
        ...(raw.secret !== undefined ? { secret: raw.secret } : {}),
        ...(raw.teaser !== undefined ? { teaser: raw.teaser } : {}),
        ...(raw.category !== undefined ? { category: raw.category } : {}),
      }))

      await saveSubjectAchievements(subjectAchievements, subject.id, userId)
      setAchievements(subjectAchievements)
    },
    [userId]
  )

  const onGameComplete = useCallback(
    async (state: GameState, allRuns: RunRecord[]): Promise<Achievement[]> => {
      const activeSubjectId =
        state.config.subjectId || activeSubjectIdRef.current || "theory-of-computation"
      const current = await loadSubjectAchievements(activeSubjectId, userId)
      const subjectRuns = allRuns.filter(
        (r) => !r.subjectId || r.subjectId === activeSubjectId
      )
      const newIds = checkNewUnlocks(current, state, subjectRuns, conditionsRef.current)
      return persistAndNotify(activeSubjectId, current, newIds, state.mode)
    },
    [persistAndNotify, userId]
  )

  const onMidRunProgress = useCallback(
    async (state: GameState): Promise<Achievement[]> => {
      const activeSubjectId =
        state.config.subjectId || activeSubjectIdRef.current || "theory-of-computation"
      const current = await loadSubjectAchievements(activeSubjectId, userId)
      const newIds = evaluateMidRunUnlocks(current, state, conditionsRef.current)
      return persistAndNotify(activeSubjectId, current, newIds, state.mode)
    },
    [persistAndNotify, userId]
  )

  const onFlashcardComplete = useCallback(
    async (
      subjectId: string,
      cardCount: number,
      allRuns: RunRecord[]
    ): Promise<Achievement[]> => {
      const activeSubjectId = subjectId || activeSubjectIdRef.current || "theory-of-computation"
      const current = await loadSubjectAchievements(activeSubjectId, userId)
      const subjectRuns = allRuns.filter(
        (r) => !r.subjectId || r.subjectId === activeSubjectId
      )
      const synthState = createFlashcardCompletionState(activeSubjectId, cardCount)
      const newIds = checkNewUnlocks(current, synthState, subjectRuns, conditionsRef.current)
      return persistAndNotify(activeSubjectId, current, newIds, "flashcards")
    },
    [persistAndNotify, userId]
  )

  const reset = useCallback(async () => {
    const activeSubjectId = activeSubjectIdRef.current || "theory-of-computation"
    const current = await loadSubjectAchievements(activeSubjectId, userId)
    const cleared = current.map((a) => ({ ...a, unlockedAt: null }))
    await saveSubjectAchievements(cleared, activeSubjectId, userId)
    setAchievements(cleared)
  }, [userId])

  return (
    <AchievementContext.Provider
      value={{
        achievements,
        toasts,
        dismissToast,
        syncSubjectAchievements,
        onGameComplete,
        onMidRunProgress,
        onFlashcardComplete,
        reset,
      }}
    >
      {children}
    </AchievementContext.Provider>
  )
}
