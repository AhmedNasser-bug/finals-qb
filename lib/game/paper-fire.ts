export const PAPER_FIRE_STORAGE_KEY = 'finalist_fire_streak_v1'
export const PAPER_FIRE_SECRET_THRESHOLD = 40
export const PAPER_FIRE_SECRET_THEME_ID = 'calm-charcoal'

const STAGE_LABELS = [
  'Spark',
  'Match',
  'Torch',
  'Blaze',
  'Wildfire',
  'Pyre',
  'Inferno',
  'Scorching',
  'Ash',
] as const

/**
 * Evolves every 5 streak points (stages 0..8, maxing out at 40+).
 */
export function getPaperFireStage(streak: number): number {
  const safe = Number.isFinite(streak) ? Math.max(0, Math.floor(streak)) : 0
  return Math.min(8, Math.floor(safe / 5))
}

export function getPaperFireStageLabel(stage: number): string {
  const idx = Math.min(STAGE_LABELS.length - 1, Math.max(0, Math.floor(stage)))
  return STAGE_LABELS[idx]
}

export function hasUnlockedCharcoalStreak(streak: number): boolean {
  return Number.isFinite(streak) && streak >= PAPER_FIRE_SECRET_THRESHOLD
}

export function loadFireStreak(): number {
  if (typeof window === 'undefined') return 0
  try {
    const raw = window.localStorage.getItem(PAPER_FIRE_STORAGE_KEY)
    const n = raw ? Number(raw) : 0
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  } catch {
    return 0
  }
}

export function saveFireStreak(streak: number): void {
  if (typeof window === 'undefined') return
  const safe = Number.isFinite(streak) ? Math.max(0, Math.floor(streak)) : 0
  try {
    window.localStorage.setItem(PAPER_FIRE_STORAGE_KEY, String(safe))
  } catch {
    // ignore storage errors
  }
}

export function resetFireStreak(): void {
  saveFireStreak(0)
}
