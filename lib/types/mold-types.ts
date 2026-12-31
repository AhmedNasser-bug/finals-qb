// ─── Subject / Question Data Contracts ───────────────────────────────────────

export type QuestionDifficulty = "Easy" | "Medium" | "Hard"
export type QuestionType = "MCQ" | "TrueFalse"
export type BloomsTaxonomyLevel =
  | "Remember"
  | "Understand"
  | "Apply"
  | "Analyze"
  | "Evaluate"
  | "Create"

export interface MCQOption {
  label: string   // "A" | "B" | "C" | "D"
  text: string
}

export interface Question {
  id: string
  type: QuestionType
  difficulty: QuestionDifficulty
  bloomsTaxonomy?: BloomsTaxonomyLevel
  category: string      // matches CategoryData.id
  subcategory?: string  // optional bite-sized sub-topic slug for roadmap levels
  question: string
  options: MCQOption[]  // for TrueFalse: [{label:"A",text:"True"},{label:"B",text:"False"}]
  answer: string        // correct option label e.g. "B"
  explanation?: string
  hint?: string

  // ── Diagram & Visual Specimen fields (opt-in, backwards-compatible) ──
  /** Mermaid diagram source code. */
  diagram?: string
  /** Layout hint: side-by-side (default) or stacked below question text. */
  diagramPosition?: "right" | "below"
  /** Width percentage for the diagram column in the split layout. Default 50. */
  diagramWidth?: number
  /** LaTeX block display math to render visually in the specimen column. */
  visualLatex?: string
  /** HTML block or rich code formatting to render visually in the specimen column. */
  visualHtml?: string
}

export interface Flashcard {
  id: string
  term: string
  definition: string
  category: string
  subcategory?: string
  front?: string
  back?: string
}

export interface TerminologyEntry {
  term: string
  definition: string
}

export interface Terminology {
  [category: string]: TerminologyEntry[]
}

export type StudyGoalPreset =
  | "finals_prep"
  | "concept_journey"
  | "quick_drill"
  | "full_revision"

export type StudyCohort = "A" | "B"

export type RoadmapViewStyle = "map" | "zen"

// Full subject payload — matches the provided SubjectData contract
export interface FullSubjectData {
  id: string
  name: string
  config: {
    title: string
    description: string
    themeColor?: string
    version?: string
    storageKey?: string
    studyGoal?: StudyGoalPreset
  }
  questions: Question[]
  flashcards: Flashcard[]
  terminology: Terminology
  achievements: RawAchievementDef[]
  [key: string]: unknown
}

export interface RawAchievementDef {
  id: string
  title: string
  description: string
  icon: string
  condition: AchievementCondition
  secret?: boolean
  teaser?: string
  category?: "milestone" | "skill" | "streak" | "secret"
}

export interface AchievementCondition {
  type:
    | "accuracy_gte"
    | "streak_gte"
    | "mode_complete"
    | "speedrun_under"
    | "no_hints"
    | "all_categories"
    | "runs_gte"
    | "all_unlocked"
    | "night_owl"
    | "flawless_timed"
    | "flashcards_complete"
  value?: number          // numeric threshold
  mode?: GameModeId       // required for mode_complete / speedrun_under / no_hints
  seconds?: number        // for speedrun_under
}

// ─── Game Engine State ────────────────────────────────────────────────────────

export type GamePhase =
  | "idle"        // not started
  | "playing"     // active session
  | "reviewing"   // showing answer reveal
  | "complete"    // session ended, results available

export interface GameState {
  phase: GamePhase
  mode: GameModeId
  questions: Question[]          // shuffled/filtered pool for this run
  currentIndex: number
  selectedOption: string | null  // option label the user picked
  isRevealed: boolean            // whether the answer is shown
  score: number                  // correct answers so far
  streak: number                 // current streak
  bestStreak: number
  wrongAnswers: number           // incorrect answers so far (used for accurate accuracy %)
  /** Per-question result history: true = correct, false = wrong, undefined = not yet answered */
  answers: (boolean | undefined)[]
  livesRemaining: number         // Survival mode only (0 = unlimited)
  startTime: number              // Date.now() when session started
  elapsedSeconds: number         // updated by the timer
  perQuestionTimeLimit: number   // 0 = no per-question limit; Survival decreases this
  perQuestionTimeRemaining: number // counts down from perQuestionTimeLimit
  globalTimeLimit: number        // 0 = no global limit; Speedrun uses this
  globalTimeRemaining: number    // counts down from globalTimeLimit
  hintsUsedTotal: number
  streakShieldActive: boolean
  streakShieldTriggeredThisQuestion?: boolean
  config: GameConfig
}

export interface GameConfig {
  mode: GameModeId
  timeLimitEnabled: boolean
  hintsEnabled: boolean
  questionCount: number           // 0 = all
  selectedCategory: string | null // practice mode or roadmap scoping
  selectedSubcategory?: string | null
  questionIds?: string[]
  subjectId: string
  difficulty?: string
  roadmapNodeId?: string
}

// ─── Core Types for MOLD V2 ─────────────────────────────────────────────────

export type GameModeId =
  | "speedrun"
  | "blitz"
  | "hardcore"
  | "survival"
  | "practice"
  | "flashcards"
  | "full-revision"

export type ModeCategory = "challenge" | "learning"

export interface GameMode {
  id: GameModeId
  label: string
  description: string
  category: ModeCategory
  /** Short tag shown in the mode card */
  tag: string
}

export type LetterGrade = "S+" | "S" | "A+" | "A" | "B+" | "C+" | "D+" | "F"

export interface RunCognitiveMetrics {
  meanLatencyMs: number
  latencyStdMs: number
  firstTouchLatencyMs: number
  hesitationIndex: number
  latencySlopeMs: number
  errorRatePct: number
  optionSwitchRate: number
  scaffoldingRate: number
  hintsUsed: number
  answeredCount: number
  bestStreak: number
}

export interface RunRecord {
  id: string
  subjectId?: string
  date: string           // ISO string
  mode: GameModeId
  score: number          // 0–100 accuracy %
  correctAnswers: number
  totalQuestions: number
  answeredQuestions?: number // excludes skipped/unanswered questions in forfeited runs
  timeTaken: number      // seconds; 0 = untimed
  streak: number
  grade: LetterGrade
  selectedCategory?: string | null // optional category targeted in practice mode
  roadmapNodeId?: string
  cognitiveMetrics?: RunCognitiveMetrics
}

export interface AggregateStats {
  totalRuns: number
  bestScore: number      // accuracy %
  bestStreak: number
  currentStreak: number
  averageScore: number
  averageResponseTimeMs?: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string           // emoji or lucide icon name
  unlockedAt: string | null  // ISO string when unlocked, null if locked
  secret?: boolean
  teaser?: string
  category?: "milestone" | "skill" | "streak" | "secret"
}

export interface SubjectData {
  id: string
  name: string
  description: string
  totalQuestions: number
  categories: CategoryData[]
}

export interface CategoryData {
  id: string
  name: string
  questionCount: number
}

export interface SetupConfig {
  timeLimitEnabled: boolean
  hintsEnabled: boolean
  questionCount: number   // 0 = all
  selectedCategory: string | null  // only used in practice mode or roadmap scoping
  selectedSubcategory?: string | null
  questionIds?: string[]
}

// ─── Grade Calculator ────────────────────────────────────────────────────────

/** Returns the theme color slug for a grade (e.g. "s-plus", "a") */
const GRADE_TOKENS: Record<LetterGrade, string> = {
  "S+": "s-plus",
  "S":  "s",
  "A+": "a-plus",
  "A":  "a",
  "B+": "b-plus",
  "C+": "c-plus",
  "D+": "d-plus",
  "F":  "f",
}

export function gradeToken(grade: LetterGrade): string {
  return GRADE_TOKENS[grade]
}

export function calculateGrade(score: number): LetterGrade {
  if (score >= 97) return "S+"
  if (score >= 93) return "S"
  if (score >= 90) return "A+"
  if (score >= 87) return "A"
  if (score >= 80) return "B+"
  if (score >= 70) return "C+"
  if (score >= 60) return "D+"
  return "F"
}

const GRADE_COLOR_CLASSES: Record<LetterGrade, string> = {
  "S+": "text-grade-s-plus",
  "S":  "text-grade-s",
  "A+": "text-grade-a-plus",
  "A":  "text-grade-a",
  "B+": "text-grade-b-plus",
  "C+": "text-grade-c-plus",
  "D+": "text-grade-d-plus",
  "F":  "text-grade-f",
}

const GRADE_BG_CLASSES: Record<LetterGrade, string> = {
  "S+": "bg-grade-s-plus",
  "S":  "bg-grade-s",
  "A+": "bg-grade-a-plus",
  "A":  "bg-grade-a",
  "B+": "bg-grade-b-plus",
  "C+": "bg-grade-c-plus",
  "D+": "bg-grade-d-plus",
  "F":  "bg-grade-f",
}

const GRADE_BG_COLOR_CLASSES: Record<LetterGrade, string> = {
  "S+": "bg-grade-s-plus/10 border-grade-s-plus/30 text-grade-s-plus",
  "S":  "bg-grade-s/10 border-grade-s/30 text-grade-s",
  "A+": "bg-grade-a-plus/10 border-grade-a-plus/30 text-grade-a-plus",
  "A":  "bg-grade-a/10 border-grade-a/30 text-grade-a",
  "B+": "bg-grade-b-plus/10 border-grade-b-plus/30 text-grade-b-plus",
  "C+": "bg-grade-c-plus/10 border-grade-c-plus/30 text-grade-c-plus",
  "D+": "bg-grade-d-plus/10 border-grade-d-plus/30 text-grade-d-plus",
  "F":  "bg-grade-f/10 border-grade-f/30 text-grade-f",
}

export function gradeColor(grade: LetterGrade): string {
  return GRADE_COLOR_CLASSES[grade]
}

export function gradeBgClass(grade: LetterGrade): string {
  return GRADE_BG_CLASSES[grade]
}

export function gradeBgColor(grade: LetterGrade): string {
  return GRADE_BG_COLOR_CLASSES[grade]
}

// ─── Mode Registry ────────────────────────────────────────────────────────────

export const GAME_MODES: GameMode[] = [
  {
    id: "speedrun",
    label: "Speedrun",
    description: "Answer questions against a ticking clock to test your speed.",
    category: "challenge",
    tag: "Time Attack",
  },
  {
    id: "blitz",
    label: "Blitz",
    description: "Quick, rapid-fire daily review with random questions.",
    category: "challenge",
    tag: "Rapid Fire",
  },
  {
    id: "hardcore",
    label: "Hardcore",
    description: "High-difficulty questions only to test your skills.",
    category: "challenge",
    tag: "Hard Only",
  },
  {
    id: "survival",
    label: "Survival",
    description: "Outlast the shrinking timer that gets faster every few questions.",
    category: "challenge",
    tag: "Progressive",
  },
  {
    id: "practice",
    label: "Practice",
    description: "Relaxed and untimed study. Select a topic to focus on.",
    category: "learning",
    tag: "Untimed",
  },
  {
    id: "flashcards",
    label: "Flashcards",
    description: "Flip cards to memorize key definitions and terms.",
    category: "learning",
    tag: "Recall",
  },
  {
    id: "full-revision",
    label: "Full Revision",
    description: "Go through all questions in their original order, like a real exam.",
    category: "learning",
    tag: "Exam Mode",
  },
]

export function computeAggregateStats(runs: RunRecord[]): AggregateStats {
  if (runs.length === 0) {
    return { totalRuns: 0, bestScore: 0, bestStreak: 0, currentStreak: 0, averageScore: 0, averageResponseTimeMs: 0 }
  }
  const totalTimeSec = runs.reduce((sum, r) => sum + r.timeTaken, 0)
  const totalQuestionsAnswered = runs.reduce((sum, r) => sum + (r.answeredQuestions ?? r.totalQuestions), 0)
  const averageResponseTimeMs = totalQuestionsAnswered > 0
    ? Math.round((totalTimeSec * 1000) / totalQuestionsAnswered)
    : 0

  let bestScore = 0
  let bestStreak = 0
  let sumScore = 0
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i]
    if (r.score > bestScore) bestScore = r.score
    if (r.streak > bestStreak) bestStreak = r.streak
    sumScore += r.score
  }

  return {
    totalRuns: runs.length,
    bestScore,
    bestStreak,
    currentStreak: runs[runs.length - 1].streak,
    averageScore: Math.round(sumScore / runs.length),
    averageResponseTimeMs,
  }
}

export function formatTime(seconds: number): string {
  if (seconds === 0) return "—"
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

const MODE_LABEL_MAP: Record<string, string> = Object.create(null)
for (const m of GAME_MODES) {
  MODE_LABEL_MAP[m.id] = m.label
}

export function modeLabel(id: GameModeId): string {
  return MODE_LABEL_MAP[id] ?? id
}

/**
 * Converts a kebab-case slug into a Title Case label.
 * e.g. "finite-automata" → "Finite Automata"
 * Single source of truth — use this instead of inline .split("-").map(...).join(" ").
 */
export function formatLabel(slug: string): string {
  const words = slug.split("-")
  const result = new Array(words.length)
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    result[i] = w.charAt(0).toUpperCase() + w.slice(1)
  }
  return result.join(" ")
}

/**
 * Calculates the accuracy percentage based on correct and wrong answers.
 * Accuracy denominator is answered questions (correct + wrong), not currentIndex.
 */
export function calculateAccuracy(score: number, wrongAnswers: number): number {
  const answeredCount = score + wrongAnswers
  return answeredCount > 0 ? Math.round((score / answeredCount) * 100) : 0
}

// ─── Streak / Focus Chain ────────────────────────────────────────────────────────

export type StreakTierName = "DORMANT" | "FOCUSED" | "LOCKED IN" | "PRECISION" | "OVERCLOCK" | "MASTERY"

export interface StreakTier {
  name: StreakTierName
  min: number
  colorClass: string
  glowClass: string
}

export const STREAK_TIERS: StreakTier[] = [
  { name: "MASTERY", min: 12, colorClass: "text-grade-a", glowClass: "shadow-ink-sm border-grade-a" },
  { name: "OVERCLOCK", min: 8, colorClass: "text-destructive", glowClass: "shadow-ink-sm border-destructive" },
  { name: "PRECISION", min: 5, colorClass: "text-grade-c-plus", glowClass: "shadow-ink-sm border-grade-c-plus" },
  { name: "LOCKED IN", min: 3, colorClass: "text-primary", glowClass: "shadow-ink-sm border-primary" },
  { name: "FOCUSED", min: 1, colorClass: "text-foreground", glowClass: "border-outline-variant" },
  { name: "DORMANT", min: 0, colorClass: "text-muted-foreground", glowClass: "border-surface-variant" },
]

export function getStreakTier(streak: number): StreakTier {
  for (let i = 0; i < STREAK_TIERS.length; i++) {
    const tier = STREAK_TIERS[i]
    if (streak >= tier.min) {
      return tier
    }
  }
  return STREAK_TIERS[STREAK_TIERS.length - 1]
}

export function getNextStreakThreshold(streak: number): number | null {
  for (let i = STREAK_TIERS.length - 1; i >= 0; i--) {
    if (STREAK_TIERS[i].min > streak) {
      return STREAK_TIERS[i].min
    }
  }
  return null
}

export function getStreakTierProgress(streak: number): { current: number, total: number } {
  const currentTier = getStreakTier(streak)
  const nextThreshold = getNextStreakThreshold(streak)
  if (nextThreshold === null) {
    return { current: 1, total: 1 } // Maxed out
  }
  const min = currentTier.min
  return {
    current: streak - min,
    total: nextThreshold - min
  }
}

/**
 * Encapsulated check to determine if a question has any active visual specimens.
 * Prevents chaining of individual visual asset OR checks across layouts.
 */
export function hasVisual(q?: Question): boolean {
  if (!q) return false
  return !!(q.diagram || q.visualLatex || q.visualHtml)
}

export interface CheatSheetQuestion extends Question {
  hintUsed: boolean
  gotWrong: boolean
  timestamp: number
}

export interface CategoryAccent {
  color: string
  border: string
  label: string
}

const ACCENT_COLOR_PALETTES: Array<{ color: string; border: string }> = [
  { color: "text-cat-0", border: "border-t-cat-0" },
  { color: "text-cat-1", border: "border-t-cat-1" },
  { color: "text-cat-2", border: "border-t-cat-2" },
  { color: "text-cat-3", border: "border-t-cat-3" },
  { color: "text-cat-4", border: "border-t-cat-4" },
  { color: "text-cat-5", border: "border-t-cat-5" },
  { color: "text-cat-6", border: "border-t-cat-6" },
  { color: "text-cat-7", border: "border-t-cat-7" },
  { color: "text-cat-8", border: "border-t-cat-8" },
  { color: "text-cat-9", border: "border-t-cat-9" },
]

/**
 * Dynamically derives a deterministic theme accent and short label for ANY category slug
 * regardless of subject (e.g. "pathophysiology", "corporate-law", "microeconomics", etc.)
 */
export function getCategoryAccent(categorySlug: string = ""): CategoryAccent {
  if (!categorySlug || categorySlug === "_general" || categorySlug === "all") {
    return { color: "text-primary", border: "border-t-primary", label: "GENERAL" }
  }

  let hash = 2166136261
  for (let i = 0; i < categorySlug.length; i++) {
    hash ^= categorySlug.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const palette = ACCENT_COLOR_PALETTES[Math.abs(hash) % ACCENT_COLOR_PALETTES.length]

  const words = categorySlug.split(/[-_\s]+/).filter(Boolean)
  let label = ""
  if (words.length > 1) {
    label = words.map((w) => w[0].toUpperCase()).slice(0, 4).join("")
  } else {
    label = categorySlug.slice(0, 4).toUpperCase()
  }

  return {
    color: palette.color,
    border: palette.border,
    label: label || "NODE",
  }
}


