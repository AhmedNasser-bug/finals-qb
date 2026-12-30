import { getOrCreateParticipantId, resolveStudyCohort } from "./study-cohort"
import {
  StudyEventSchema,
  type StudyCohort,
  type StudyEvent,
  type StudyEventInput,
} from "./study-types"

const LOCAL_EVENTS_KEY = "finalist_study_events_v1"
const SESSION_START_PREFIX = "finalist_study_landed_v1_"
const MAX_LOCAL_EVENTS = 500

function generateEventId(): string {
  const rand = Math.random().toString(36).slice(2, 10)
  return `ev_${Date.now().toString(36)}_${rand}`
}

export function sanitizeSubjectSlug(raw: string): string {
  const clean = (raw || "unknown").replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80)
  return clean || "unknown"
}

export function loadLocalStudyEvents(): StudyEvent[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const valid: StudyEvent[] = []
    for (const item of parsed) {
      const res = StudyEventSchema.safeParse(item)
      if (res.success) valid.push(res.data)
    }
    return valid
  } catch {
    return []
  }
}

function saveLocalStudyEvent(event: StudyEvent): void {
  if (typeof window === "undefined") return
  try {
    const current = loadLocalStudyEvents()
    const next = [...current, event].slice(-MAX_LOCAL_EVENTS)
    window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
}

export function getOrRecordSubjectFirstSeenMs(subjectId: string): number {
  const now = Date.now()
  if (typeof window === "undefined") return now
  const key = `${SESSION_START_PREFIX}${sanitizeSubjectSlug(subjectId)}`
  try {
    const existing = window.localStorage.getItem(key)
    const parsed = existing ? Number(existing) : NaN
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= now) {
      return parsed
    }
    window.localStorage.setItem(key, String(now))
    return now
  } catch {
    return now
  }
}

/**
 * Records a strictly zero-PII study event into the local browser ring buffer
 * and asynchronously posts it to `/api/study/events` (never blocks UX or throws offline).
 */
export function trackStudyEvent(
  partial: Omit<StudyEventInput, "participantId" | "cohort"> & {
    participantId?: string
    cohort?: StudyCohort
  }
): StudyEvent | null {
  if (typeof window === "undefined") return null

  const candidate = {
    ...partial,
    id: partial.id ?? generateEventId(),
    participantId: partial.participantId ?? getOrCreateParticipantId(),
    cohort: partial.cohort ?? resolveStudyCohort(),
    subjectId: sanitizeSubjectSlug(partial.subjectId),
    ts: partial.ts ?? new Date().toISOString(),
  }

  const parsed = StudyEventSchema.safeParse(candidate)
  if (!parsed.success) return null

  const event = parsed.data
  saveLocalStudyEvent(event)

  try {
    void fetch("/api/study/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events: [event] }),
      keepalive: true,
    }).catch(() => {
      // Offline-first: swallow network failures silently
    })
  } catch {
    // ignore fetch init errors
  }

  return event
}
