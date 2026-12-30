import type {
  AchievementCondition,
  FullSubjectData,
  RawAchievementDef,
} from "@/lib/mold-types"

/**
 * Universal baseline achievements injected into subjects that ship without
 * their own achievement definitions (e.g., theory-of-computation, Quick Forge decks).
 */
export const DEFAULT_BASE_ACHIEVEMENTS: RawAchievementDef[] = [
  {
    id: "first-run",
    title: "First Stamp",
    description: "Complete your first study session in this subject.",
    icon: "Award",
    category: "milestone",
    condition: { type: "runs_gte", value: 1 },
  },
  {
    id: "sharp-80",
    title: "Sharp Recall",
    description: "Finish a drill with 80% accuracy or higher.",
    icon: "Target",
    category: "skill",
    condition: { type: "accuracy_gte", value: 80 },
  },
  {
    id: "streak-5",
    title: "Five in a Row",
    description: "Chain 5 correct answers without breaking focus.",
    icon: "Flame",
    category: "streak",
    condition: { type: "streak_gte", value: 5 },
  },
  {
    id: "no-hints-clean",
    title: "Unassisted Clear",
    description: "Complete a session without opening a single hint.",
    icon: "EyeOff",
    category: "skill",
    condition: { type: "no_hints" },
  },
  {
    id: "flashcard-warm",
    title: "Deck Flipper",
    description: "Finish a full flashcard recall session.",
    icon: "Layers",
    category: "milestone",
    condition: { type: "flashcards_complete", value: 1 },
  },
  {
    id: "mastery-runs-5",
    title: "Dedicated Scholar",
    description: "Complete 5 study sessions in this subject.",
    icon: "Trophy",
    category: "milestone",
    condition: { type: "runs_gte", value: 5 },
  },
]

/**
 * Hidden challenge achievements appended to every subject lacking secrets.
 */
export const DEFAULT_SECRET_ACHIEVEMENTS: RawAchievementDef[] = [
  {
    id: "secret-night-owl",
    title: "Midnight Scholar",
    description: "Finished a session between 22:00 and 04:59 with 70%+ accuracy.",
    icon: "Moon",
    secret: true,
    category: "secret",
    teaser: "Some scholars sharpen blades while the campus sleeps...",
    condition: { type: "night_owl", value: 70 },
  },
  {
    id: "secret-flawless-speed",
    title: "Untouched Clock",
    description: "Cleared a timed drill with 100% accuracy and zero hints.",
    icon: "Zap",
    secret: true,
    category: "secret",
    teaser: "Speed without a single slip unlocks something hidden...",
    condition: { type: "flawless_timed", value: 100 },
  },
  {
    id: "secret-comeback-shield",
    title: "Unbroken Eight",
    description: "Held an unbroken streak of 8 correct answers in a single run.",
    icon: "Shield",
    secret: true,
    category: "secret",
    teaser: "Hold an unbroken chain long enough to bend the rules...",
    condition: { type: "streak_gte", value: 8 },
  },
]

export const DEFAULT_CONDITION_MAP: Record<string, AchievementCondition> =
  Object.fromEntries(
    [...DEFAULT_BASE_ACHIEVEMENTS, ...DEFAULT_SECRET_ACHIEVEMENTS].map((def) => [
      def.id,
      def.condition,
    ])
  )

/**
 * Ensures every subject has both baseline achievements (when empty) and
 * secret challenges (when none are already marked secret).
 */
export function mergeSubjectWithDefaults(subject: FullSubjectData): RawAchievementDef[] {
  const existing = Array.isArray(subject.achievements) ? subject.achievements : []
  if (existing.length === 0) {
    return [...DEFAULT_BASE_ACHIEVEMENTS, ...DEFAULT_SECRET_ACHIEVEMENTS]
  }
  if (existing.some((def) => Boolean(def.secret))) {
    return existing
  }
  const existingIds = new Set(existing.map((def) => def.id))
  const missingSecrets = DEFAULT_SECRET_ACHIEVEMENTS.filter(
    (def) => !existingIds.has(def.id)
  )
  return [...existing, ...missingSecrets]
}
