import type { StudyGoalPreset } from "../types/mold-types.ts"
import type { RoadmapIconId, RoadmapIconStyle } from "./roadmap-icons.ts"

export interface RoadmapPrefs {
  studyGoal?: StudyGoalPreset
  iconStyle: RoadmapIconStyle
  rerollSeed: number
  iconOverrides: Record<string, RoadmapIconId>
}

const PREFS_KEY_PREFIX = "finalist_roadmap_prefs_v1_"
const INTRO_SEEN_PREFIX = "finalist_roadmap_intro_seen_v1_"

const DEFAULT_PREFS: RoadmapPrefs = {
  iconStyle: "mix",
  rerollSeed: 0,
  iconOverrides: {},
}

export function loadRoadmapPrefs(subjectId: string): RoadmapPrefs {
  if (typeof window === "undefined") return { ...DEFAULT_PREFS, iconOverrides: {} }
  try {
    const raw = window.localStorage.getItem(`${PREFS_KEY_PREFIX}${subjectId}`)
    if (!raw) return { ...DEFAULT_PREFS, iconOverrides: {} }
    const parsed = JSON.parse(raw) as Partial<RoadmapPrefs>
    const iconStyle: RoadmapIconStyle =
      parsed.iconStyle === "mode" || parsed.iconStyle === "weird" || parsed.iconStyle === "mix"
        ? parsed.iconStyle
        : "mix"
    return {
      studyGoal: parsed.studyGoal,
      iconStyle,
      rerollSeed: typeof parsed.rerollSeed === "number" ? parsed.rerollSeed : 0,
      iconOverrides:
        parsed.iconOverrides && typeof parsed.iconOverrides === "object"
          ? { ...parsed.iconOverrides }
          : {},
    }
  } catch {
    return { ...DEFAULT_PREFS, iconOverrides: {} }
  }
}

export function saveRoadmapPrefs(subjectId: string, prefs: RoadmapPrefs): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(`${PREFS_KEY_PREFIX}${subjectId}`, JSON.stringify(prefs))
  } catch {
    // ignore storage quota errors
  }
}

const INTRO_SEEN_KEY = "finalist_roadmap_tour_seen_v2"

export function hasSeenRoadmapIntro(_subjectId?: string): boolean {
  if (typeof window === "undefined") return true
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === "1"
  } catch {
    return false
  }
}

export function markRoadmapIntroSeen(_subjectId?: string): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, "1")
  } catch {
    // ignore storage errors
  }
}
