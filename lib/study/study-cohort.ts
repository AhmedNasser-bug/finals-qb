import type { StudyCohort } from "./study-types"

const PARTICIPANT_KEY = "finalist_study_participant_v1"
const COHORT_OVERRIDE_KEY = "finalist_study_cohort_v1"

function randomUuid(): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID()
  }
  const s = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`
  return `p-${s}`
}

/** Deterministic FNV-1a bucket assignment for reproducible 50/50 A/B splits. */
export function assignCohortFromParticipantId(participantId: string): StudyCohort {
  let hash = 2166136261
  for (let i = 0; i < participantId.length; i++) {
    hash ^= participantId.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) % 2 === 0 ? "A" : "B"
}

export function getOrCreateParticipantId(): string {
  if (typeof window === "undefined") return "ssr-participant"
  try {
    const existing = window.localStorage.getItem(PARTICIPANT_KEY)
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing
    }
    const created = randomUuid()
    window.localStorage.setItem(PARTICIPANT_KEY, created)
    return created
  } catch {
    return randomUuid()
  }
}

export function parseCohortParam(urlSearch?: string): StudyCohort | null {
  if (!urlSearch) return null
  try {
    const clean = urlSearch.startsWith("?") ? urlSearch.slice(1) : urlSearch
    const params = new URLSearchParams(clean)
    const raw = params.get("ab")?.trim().toUpperCase()
    if (raw === "A" || raw === "B") return raw
    return null
  } catch {
    return null
  }
}

export function setStudyCohortOverride(cohort: StudyCohort): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(COHORT_OVERRIDE_KEY, cohort)
  } catch {
    // ignore storage errors
  }
}

export function getStoredCohortOverride(): StudyCohort | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(COHORT_OVERRIDE_KEY)
    if (raw === "A" || raw === "B") return raw
    return null
  } catch {
    return null
  }
}

/**
 * Resolves the active A/B cohort:
 * 1. Explicit `?ab=A` / `?ab=B` URL query override (and persists it)
 * 2. Stored user override in localStorage
 * 3. Deterministic 50/50 split from anonymous participantId
 */
export function resolveStudyCohort(urlSearch?: string): StudyCohort {
  const fromUrl = parseCohortParam(urlSearch)
  if (fromUrl) {
    setStudyCohortOverride(fromUrl)
    return fromUrl
  }
  const stored = getStoredCohortOverride()
  if (stored) return stored
  const pid = getOrCreateParticipantId()
  return assignCohortFromParticipantId(pid)
}
