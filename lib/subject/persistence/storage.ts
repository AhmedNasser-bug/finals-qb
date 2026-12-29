import type { FullSubjectData, SubjectData, CategoryData } from "../../types/mold-types"
import { deriveCategoriesFromSubject } from "../subject-store"
import { autoFixSubjectData } from "./auto-fix"
import { repairBadEscapes, repairJson } from "./json-repair"
import { SUBJECTS_KEY, type ParseSubjectJsonResult } from "./types"
import { validateSubjectData } from "./validator"

/**
 * Safely parse a raw JSON string. Returns { data } on success or { parseError } on failure.
 * Incorporates automated JSON repairs for common syntax errors.
 */
function handleParseError(
  jsonToParse: string,
  fixedWarnings: string[],
  originalError: unknown
): ParseSubjectJsonResult {
  const { repaired, fixedIssues } = repairJson(jsonToParse)
  for (const issue of fixedIssues) {
    if (!fixedWarnings.includes(issue)) {
      fixedWarnings.push(issue)
    }
  }
  try {
    const parsed = JSON.parse(repaired)
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      autoFixSubjectData(parsed, fixedWarnings)
    }
    return { data: parsed, fixedWarnings }
  } catch (err) {
    const msg = originalError instanceof SyntaxError ? originalError.message : "Invalid JSON."
    return { parseError: `JSON parse error: ${msg}` }
  }
}

export function parseSubjectJson(raw: string): ParseSubjectJsonResult {
  const fixedWarnings: string[] = []
  const { repaired, fixed } = repairBadEscapes(raw)
  let jsonToParse = repaired
  if (fixed) {
    fixedWarnings.push("Repaired invalid escape characters inside string literals (e.g. backslashes not followed by valid escape codes).")
  }

  try {
    const parsed = JSON.parse(jsonToParse)
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      autoFixSubjectData(parsed, fixedWarnings)
    }
    return { data: parsed, fixedWarnings }
  } catch (e) {
    return handleParseError(jsonToParse, fixedWarnings, e)
  }
}

// ─── Persistence ──────────────────────────────────────────────────────────────

/** Load all stored subjects. Returns [] if storage is empty or corrupted. */
export function loadSubjects(): FullSubjectData[] {
  try {
    const raw = localStorage.getItem(SUBJECTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    
    // Pass everything through validateSubjectData so old formats are normalised at runtime
    const validSubjects: FullSubjectData[] = []
    for (const item of parsed) {
      const res = validateSubjectData(item)
      if (res.valid && res.subject) {
        validSubjects.push(res.subject)
      }
    }
    return validSubjects
  } catch {
    return []
  }
}

/** Persist the full subjects list. Overwrites existing storage. */
export function saveSubjects(subjects: FullSubjectData[]): void {
  try {
    localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects))
  } catch {
    // Quota exceeded — silently skip in demo; production would surface this
  }
}

/**
 * Add a new subject. If a subject with the same id already exists, it is
 * replaced (idempotent upsert). Returns the updated list.
 */
export function addSubject(subjects: FullSubjectData[], incoming: FullSubjectData): FullSubjectData[] {
  const updated = subjects.filter((s) => s.id !== incoming.id)
  return [...updated, incoming]
}

/** Remove a subject by id. Returns the updated list. */
export function removeSubject(subjects: FullSubjectData[], id: string): FullSubjectData[] {
  return subjects.filter((s) => s.id !== id)
}

// ─── Projection helpers ───────────────────────────────────────────────────────

/** Convert a FullSubjectData into the lightweight SubjectData shape used by the Home Screen. */
export function toSubjectData(full: FullSubjectData): SubjectData {
  const categories: CategoryData[] = deriveCategoriesFromSubject(full)
  return {
    id: full.id,
    name: full.name,
    description: full.config.description,
    totalQuestions: full.questions.length,
    categories,
  }
}
