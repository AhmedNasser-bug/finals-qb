import type { FullSubjectData } from "../../types/mold-types"

// ─── Storage key & shared validation constants ────────────────────────────────
export const SUBJECTS_KEY = "mold_v2_subjects"

export const VALID_STUDY_GOALS = new Set([
  "finals_prep",
  "concept_journey",
  "quick_drill",
  "full_revision",
])

export const VALID_DIFFICULTIES = new Set(["Easy", "Medium", "Hard"])
export const VALID_TYPES = new Set(["MCQ", "TrueFalse"])

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
  subject?: FullSubjectData
}

export type ParseSubjectJsonResult =
  | { data: unknown; parseError?: never; fixedWarnings?: string[] }
  | { data?: never; parseError: string; fixedWarnings?: never }
