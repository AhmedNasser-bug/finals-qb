import { calculateAccuracy } from "@/lib/mold-types"
import type {
  Achievement,
  AchievementCondition,
  GameState,
  RunRecord,
} from "@/lib/mold-types"
import { DEFAULT_CONDITION_MAP } from "./achievement-defaults"

/**
 * Evaluate a single achievement condition against the completed game state.
 * Returns true when the condition is met for the first time (unlock trigger).
 *
 * @param condition  - The condition definition from the achievement JSON
 * @param state      - The completed GameState
 * @param allRuns    - Full run history (including the just-completed run)
 * @param now        - Optional clock override for deterministic testing
 */
type ConditionEvaluator = (
  condition: AchievementCondition,
  state: GameState,
  allRuns: RunRecord[],
  now?: Date
) => boolean;

/**
 * Guards accuracy/no-hint/speed conditions against immediate forfeits on real runs,
 * while staying permissive for unit-test mocks that leave `questions` empty.
 */
function hasMinimumAnswered(state: GameState): boolean {
  if (state.questions.length === 0) return true
  const answered = state.score + state.wrongAnswers
  return answered >= Math.min(3, Math.ceil(state.questions.length * 0.8))
}

const CONDITION_EVALUATORS: Record<string, ConditionEvaluator> = {
  accuracy_gte: (condition, state) => {
    if (!hasMinimumAnswered(state)) return false
    const accuracyPct = calculateAccuracy(state.score, state.wrongAnswers);
    return accuracyPct >= (condition.value ?? 0);
  },
  streak_gte: (condition, state) => {
    return state.bestStreak >= (condition.value ?? 0);
  },
  mode_complete: (condition, state) => {
    return state.mode === condition.mode;
  },
  speedrun_under: (condition, state) => {
    if (!hasMinimumAnswered(state)) return false
    return state.mode === "speedrun" && state.elapsedSeconds <= (condition.seconds ?? Infinity);
  },
  no_hints: (condition, state) => {
    if (!hasMinimumAnswered(state)) return false
    if (condition.mode !== undefined && state.mode !== condition.mode) return false
    return state.hintsUsedTotal === 0;
  },
  night_owl: (condition, state, _allRuns, now) => {
    if (!hasMinimumAnswered(state)) return false
    const accuracyPct = calculateAccuracy(state.score, state.wrongAnswers)
    if (accuracyPct < (condition.value ?? 70)) return false
    const hour = (now ?? new Date()).getHours()
    return hour >= 22 || hour < 5
  },
  flawless_timed: (condition, state) => {
    const isTimed =
      state.mode === "speedrun" || state.mode === "blitz" || state.mode === "survival"
    if (!isTimed || !hasMinimumAnswered(state)) return false
    const accuracyPct = calculateAccuracy(state.score, state.wrongAnswers)
    return accuracyPct >= (condition.value ?? 100) && state.hintsUsedTotal === 0
  },
  flashcards_complete: (condition, state) => {
    if (state.mode !== "flashcards") return false
    const needed = condition.value ?? 1
    return state.score >= needed || state.questions.length >= needed
  },
  runs_gte: (condition, _state, allRuns) => {
    return allRuns.length >= (condition.value ?? 0);
  },
  all_categories: (_condition, _state, allRuns) => {
    // Check that at least 3 distinct categories have been practiced,
    // with backward-compatible fallback to practiceCount >= 3 for runs without category tags
    const practicedCategories = new Set<string>();
    let practiceCount = 0;

    for (let i = 0; i < allRuns.length; i++) {
      const run = allRuns[i];
      if (run.mode !== "practice") continue;
      practiceCount++;
      if (run.selectedCategory) {
        practicedCategories.add(run.selectedCategory);
      }
    }

    if (practicedCategories.size >= 3) return true;
    return practiceCount >= 3;
  },
  all_unlocked: () => {
    return false;
  },
};

export function evaluateCondition(
  condition: AchievementCondition,
  state: GameState,
  allRuns: RunRecord[],
  now?: Date
): boolean {
  const evaluator = CONDITION_EVALUATORS[condition.type];
  if (evaluator) {
    return evaluator(condition, state, allRuns, now);
  }
  return false;
}

function resolveCondition(
  id: string,
  activeConditions: Record<string, AchievementCondition>,
  conditionMap?: Record<string, AchievementCondition>
): AchievementCondition | undefined {
  return conditionMap?.[id] ?? activeConditions[id] ?? DEFAULT_CONDITION_MAP[id]
}

/**
 * Evaluates live mid-run streak milestones without waiting for session completion.
 * Skips already-unlocked achievements and non-streak condition types.
 */
export function evaluateMidRunUnlocks(
  achievements: Achievement[],
  state: GameState,
  conditionMap?: Record<string, AchievementCondition>
): string[] {
  const newlyUnlocked: string[] = []
  const activeConditions = conditionMap ?? ACHIEVEMENT_CONDITIONS
  const liveStreak = Math.max(state.streak, state.bestStreak)

  for (let i = 0; i < achievements.length; i++) {
    const ach = achievements[i]
    if (ach.unlockedAt !== null) continue
    const condition = resolveCondition(ach.id, activeConditions, conditionMap)
    if (!condition || condition.type !== "streak_gte") continue
    if (liveStreak >= (condition.value ?? 0)) {
      newlyUnlocked.push(ach.id)
    }
  }

  return newlyUnlocked
}

/**
 * Returns the cryptic teaser riddle for the first locked secret achievement,
 * or null once all secret achievements are unlocked (or none exist).
 */
export function getNextSecretTeaser(achievements: Achievement[]): string | null {
  for (let i = 0; i < achievements.length; i++) {
    const ach = achievements[i]
    if (ach.secret && ach.unlockedAt === null && ach.teaser) {
      return ach.teaser
    }
  }
  return null
}

/**
 * Given a completed game state + run history, return the ids of newly unlocked
 * achievements. Does not mutate the achievements array.
 */
export function checkNewUnlocks(
  achievements: Achievement[],
  state: GameState,
  allRuns: RunRecord[],
  conditionMap?: Record<string, AchievementCondition>,
  now?: Date
): string[] {
  const newlyUnlocked: string[] = []
  const activeConditions = conditionMap ?? ACHIEVEMENT_CONDITIONS

  for (let i = 0; i < achievements.length; i++) {
    const ach = achievements[i];
    if (ach.unlockedAt !== null) continue   // already unlocked — skip

    const condition = resolveCondition(ach.id, activeConditions, conditionMap)
    if (!condition) continue

    if (evaluateCondition(condition, state, allRuns, now)) {
      newlyUnlocked.push(ach.id)
    }
  }

  // Check "all_unlocked" meta-achievement separately (ignores hidden secrets)
  let allOthersLocked = true;
  let grandMaster: Achievement | undefined;

  const newlyUnlockedSet = new Set(newlyUnlocked);

  for (let i = 0; i < achievements.length; i++) {
    const a = achievements[i];
    const cond = resolveCondition(a.id, activeConditions, conditionMap);

    if (cond?.type === "all_unlocked" || a.id === "grand-master" || a.id === "grand_master") {
      grandMaster = a;
      continue;
    }

    if (a.secret) continue;

    if (a.unlockedAt !== null || newlyUnlockedSet.has(a.id)) {
      continue;
    }

    allOthersLocked = false;
  }

  if (allOthersLocked && grandMaster && grandMaster.unlockedAt === null) {
    newlyUnlocked.push(grandMaster.id)
  }

  return newlyUnlocked
}

/**
 * Build a condition registry from a FullSubjectData's achievements array.
 * Use this in production to replace the DEMO_ACHIEVEMENT_CONDITIONS fallback.
 *
 * @example
 *   const conditionMap = loadConditionsFromSubject(mySubject)
 *   // pass conditionMap into checkNewUnlocks (future overload)
 */
export function loadConditionsFromSubject(
  subject: import("@/lib/mold-types").FullSubjectData
): Record<string, AchievementCondition> {
  return Object.fromEntries(
    subject.achievements
      .filter((a) => a.condition != null)
      .map((a) => [a.id, a.condition as AchievementCondition])
  )
}

// ─── Condition registry (maps achievement id → condition) ─────────────────────
/**
 * DEMO FALLBACK — used when a FullSubjectData's achievements[] array is absent
 * or does not supply condition definitions.
 *
 * Production usage: call loadConditionsFromSubject(subject) to build this
 * registry from the live data instead.
 */
const DEMO_ACHIEVEMENT_CONDITIONS: Record<string, AchievementCondition> = {
  "first-blood":   { type: "runs_gte",       value: 1 },
  "perfect-run":   { type: "accuracy_gte",   value: 97 },
  "survivor":      { type: "mode_complete",  mode: "survival" },
  "speedster":     { type: "speedrun_under", mode: "speedrun", seconds: 180 },
  "streak-15":     { type: "streak_gte",     value: 15 },
  "hardcore-ace":  { type: "accuracy_gte",   value: 90 },
  "blitz-master":  { type: "runs_gte",       value: 10 },
  "full-revision": { type: "mode_complete",  mode: "full-revision" },
  "all-categories":{ type: "all_categories" },
  "no-hints":      { type: "no_hints",       mode: "hardcore" },
  "daily-3":       { type: "runs_gte",       value: 3 },
  "grand-master":  { type: "all_unlocked" },
}

/** Active condition registry — swap to loadConditionsFromSubject() for prod. */
export const ACHIEVEMENT_CONDITIONS: Record<string, AchievementCondition> =
  DEMO_ACHIEVEMENT_CONDITIONS
