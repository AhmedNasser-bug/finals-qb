import { z } from "zod"

export const STUDY_EVENT_TYPES = [
  "session_landed",
  "intro_completed",
  "intro_skipped",
  "first_drill_started",
  "subject_created",
  "run_completed",
  "milestone_unlocked",
  "achievement_unlocked",
  "achievement_gallery_opened",
  "ux_friction",
  "study_feedback",
] as const

export type StudyEventType = (typeof STUDY_EVENT_TYPES)[number]

export const FEEDBACK_DOWNFALL_TAGS = [
  "none_smooth",
  "timer_stress",
  "navigation_unclear",
  "too_hard",
  "wording_unclear",
  "too_many_steps",
] as const

export type FeedbackDownfallTag = (typeof FEEDBACK_DOWNFALL_TAGS)[number]

export const FEEDBACK_TRIGGERS = ["first_concept_done", "three_plays", "manual"] as const
export type FeedbackTriggerReason = (typeof FEEDBACK_TRIGGERS)[number]

export const STUDY_COHORTS = ["A", "B"] as const
export type StudyCohort = (typeof STUDY_COHORTS)[number]

export const STUDY_MODES = [
  "speedrun",
  "blitz",
  "hardcore",
  "survival",
  "practice",
  "flashcards",
  "full-revision",
] as const

export const STUDY_GOALS = [
  "finals_prep",
  "concept_journey",
  "quick_drill",
  "full_revision",
] as const

export const CREATE_METHODS = ["quick_forge", "full_importer", "share_link", "byo_prompt"] as const

/**
 * Strictly zero-PII anonymous study event contract.
 * Unknown keys (emails, names, stems, answers, extra free-text) are stripped by Zod.
 */
export const StudyEventSchema = z
  .object({
    id: z.string().min(4).max(80).regex(/^[a-zA-Z0-9_-]+$/),
    participantId: z.string().min(8).max(64).regex(/^[a-zA-Z0-9_-]+$/),
    cohort: z.enum(STUDY_COHORTS),
    subjectId: z.string().min(1).max(80).regex(/^[a-zA-Z0-9._-]+$/),
    eventType: z.enum(STUDY_EVENT_TYPES),
    ts: z.string().min(10).max(40),
    durationMs: z.number().finite().min(0).max(86_400_000).optional(),
    scorePct: z.number().finite().min(0).max(100).optional(),
    baselineScorePct: z.number().finite().min(0).max(100).optional(),
    hakeGain: z.number().finite().min(-5).max(1).optional(),
    timeToMasterySec: z.number().finite().min(0).max(604_800).optional(),
    nodeIndex: z.number().int().min(0).max(20).optional(),
    hintsUsed: z.number().int().min(0).max(500).optional(),
    frictionCount: z.number().int().min(0).max(500).optional(),
    mode: z.enum(STUDY_MODES).optional(),
    studyGoal: z.enum(STUDY_GOALS).optional(),
    createMethod: z.enum(CREATE_METHODS).optional(),
    achievementId: z.string().min(1).max(64).regex(/^[a-zA-Z0-9_-]+$/).optional(),
    isSecret: z.boolean().optional(),
    // Mathematical cognitive telemetry vector fields
    meanLatencyMs: z.number().finite().min(0).max(300_000).optional(),
    latencyStdMs: z.number().finite().min(0).max(300_000).optional(),
    firstTouchLatencyMs: z.number().finite().min(0).max(300_000).optional(),
    hesitationIndex: z.number().finite().min(0).max(100).optional(),
    latencySlopeMs: z.number().finite().min(-300_000).max(300_000).optional(),
    errorRatePct: z.number().finite().min(0).max(100).optional(),
    optionSwitchRate: z.number().finite().min(0).max(50).optional(),
    scaffoldingRate: z.number().finite().min(0).max(20).optional(),
    bestStreak: z.number().int().min(0).max(1000).optional(),
    answeredCount: z.number().int().min(0).max(1000).optional(),
    // Pilot study feedback fields (strictly anonymized)
    learningRating: z.number().int().min(1).max(5).optional(),
    usabilityRating: z.number().int().min(1).max(5).optional(),
    motivationRating: z.number().int().min(1).max(5).optional(),
    downfallTags: z.array(z.enum(FEEDBACK_DOWNFALL_TAGS)).max(6).optional(),
    feedbackNote: z.string().max(280).optional(),
    triggerReason: z.enum(FEEDBACK_TRIGGERS).optional(),
  })
  .strip()

export type StudyEvent = z.infer<typeof StudyEventSchema>

export const StudyEventBatchSchema = z.object({
  events: z.array(StudyEventSchema).min(1).max(50),
})

export type StudyEventInput = Omit<StudyEvent, "id" | "ts"> & {
  id?: string
  ts?: string
}

export type StudyStorageBackend = "postgres" | "turso" | "upstash-kv" | "local-ndjson"

export interface StudyBackendInfo {
  backend: StudyStorageBackend
  durable: boolean
  label: string
}
