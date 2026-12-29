import type { FullSubjectData } from "../../types/mold-types"
import type { ValidationResult } from "./types"
import {
  normalizeAchievements,
  normalizeFlashcards,
  normalizeTerminology,
} from "./validator-normalizers"
import {
  validateAchievementsArray,
  validateConfigBlock,
  validateFlashcardsArray,
  validateQuestionsArray,
  validateTerminologyDict,
} from "./validator-rules"

/**
 * Validates a parsed JSON object against the FullSubjectData contract.
 * Returns detailed field-level errors so the UI can display actionable feedback.
 * Does NOT throw — always returns a ValidationResult.
 *
 * LEGACY COMPATIBILITY — the following are normalised automatically (warning, not error):
 *   - flashcards with "front"/"back" keys  → remapped to "term"/"definition"
 *   - flashcards missing "category"        → defaulted to "_general"
 *   - terminology as flat { term: string } → lifted to { _general: [{term, definition}] }
 *   - achievements missing "icon"          → defaulted to "Award"
 *   - achievements missing "condition"     → defaulted to { type: "runs_gte", value: 1 }
 *   - achievements with unknown cond type  → condition reset to runs_gte:1 (warning only)
 */
export function validateSubjectData(raw: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { valid: false, errors: ["Root value must be a JSON object, not an array or primitive."], warnings }
  }

  // Shallow-clone so normalisation does not mutate the caller's object
  const obj = { ...(raw as Record<string, unknown>) }

  // ════════════════════════════════════════════════════════════════════════════
  // PHASE 1 — NORMALISATION  (legacy → current schema, warnings only)
  // ════════════════════════════════════════════════════════════════════════════

  normalizeFlashcards(obj, warnings);
  normalizeTerminology(obj, warnings);
  normalizeAchievements(obj, warnings);

  // ════════════════════════════════════════════════════════════════════════════
  // PHASE 2 — STRICT VALIDATION  (hard errors only for broken core data)
  // ════════════════════════════════════════════════════════════════════════════

  // Required top-level string fields
  if (typeof obj.id !== "string" || obj.id.trim() === "") {
    errors.push('Missing required string field: "id".')
  }
  if (typeof obj.name !== "string" || obj.name.trim() === "") {
    errors.push('Missing required string field: "name".')
  }

  validateConfigBlock(obj, errors);
  validateQuestionsArray(obj, errors);
  validateFlashcardsArray(obj, errors, warnings);
  validateTerminologyDict(obj, warnings);
  validateAchievementsArray(obj, warnings);

  if (errors.length > 0) {
    return { valid: false, errors, warnings }
  }

  return {
    valid: true,
    errors: [],
    warnings,
    subject: obj as unknown as FullSubjectData,
  }
}
