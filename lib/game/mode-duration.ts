import type { GameModeId } from "../types/mold-types.ts"

export interface ModeDurationInput {
  mode: GameModeId
  requestedQuestionCount: number
  totalQuestions: number
  totalFlashcards: number
  hardQuestionCount: number
  selectedCategoryCount?: number | null
  timeLimitEnabled?: boolean
}

export interface ModeDurationEstimate {
  mode: GameModeId
  effectiveCount: number
  unitLabel: "Qs" | "cards"
  estimatedSeconds: number
  estimatedMinutes: number
  isCapped: boolean
  label: string
  paceNote: string
  unavailableReason?: string
}

export function estimateSurvivalCapSeconds(count: number): number {
  let total = 0
  for (let i = 0; i < count; i++) {
    total += Math.max(5, 15 - Math.floor(i / 5))
  }
  return total
}

export function formatEstimatedDuration(seconds: number, isCapped = false): string {
  if (seconds <= 0) return "0 min"
  if (seconds < 60) return isCapped ? "≤ 1 min" : "< 1 min"
  const mins = Math.max(1, Math.round(seconds / 60))
  if (mins < 60) return isCapped ? `≤ ${mins} min` : `~${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m < 5 ? `~${h}h` : `~${h}h ${m}m`
}

export function questionCountForTimeBudget(
  targetMinutes: number,
  maxQuestions: number,
  secondsPerQuestion = 35
): number {
  if (maxQuestions <= 0) return 0
  const maxFit = Math.floor((targetMinutes * 60) / secondsPerQuestion)
  if (maxFit >= maxQuestions) return 0
  const clamped = Math.max(5, Math.min(maxQuestions, maxFit))
  return Math.max(5, Math.round(clamped / 5) * 5)
}

export function estimateModeDuration(input: ModeDurationInput): ModeDurationEstimate {
  const basePool = Math.max(
    0,
    input.selectedCategoryCount != null ? input.selectedCategoryCount : input.totalQuestions
  )
  const timeLimit = input.timeLimitEnabled !== false
  const requested = input.requestedQuestionCount

  let effectiveCount = 0
  let unitLabel: "Qs" | "cards" = "Qs"
  let estimatedSeconds = 0
  let isCapped = false
  let paceNote = ""
  let unavailableReason: string | undefined

  switch (input.mode) {
    case "full-revision":
      effectiveCount = basePool
      estimatedSeconds = effectiveCount * 35
      paceNote = "~35s/Q ordered review"
      break
    case "flashcards":
      unitLabel = "cards"
      effectiveCount = Math.max(0, input.totalFlashcards)
      estimatedSeconds = effectiveCount * 15
      paceNote = "~15s/card SM-2"
      if (effectiveCount === 0) unavailableReason = "No flashcards in this deck"
      break
    case "speedrun": {
      effectiveCount = requested > 0 ? Math.min(requested, basePool) : basePool
      const raw = effectiveCount * 18
      estimatedSeconds = timeLimit ? Math.min(300, raw) : raw
      isCapped = timeLimit && raw >= 300
      paceNote = timeLimit ? "5m global cap" : "~18s/Q fast pace"
      break
    }
    case "blitz": {
      const req = requested > 0 ? requested : 20
      effectiveCount = Math.min(req, basePool)
      const raw = effectiveCount * 10
      estimatedSeconds = timeLimit ? Math.min(120, raw) : raw
      isCapped = timeLimit && raw >= 120
      paceNote = timeLimit ? "2m rapid cap" : "~10s/Q rapid"
      break
    }
    case "survival":
      effectiveCount = requested > 0 ? Math.min(requested, basePool) : basePool
      if (timeLimit) {
        const cap = estimateSurvivalCapSeconds(effectiveCount)
        estimatedSeconds = Math.max(effectiveCount * 4, Math.round(cap * 0.75))
        paceNote = "15s→5s/Q ramp · 3 lives"
      } else {
        estimatedSeconds = effectiveCount * 25
        paceNote = "~25s/Q · 3 lives"
      }
      break
    case "hardcore": {
      const hardPool = input.hardQuestionCount >= 5 ? input.hardQuestionCount : basePool
      effectiveCount = requested > 0 ? Math.min(requested, hardPool) : hardPool
      estimatedSeconds = effectiveCount * 45
      paceNote = "~45s/Q hard focus"
      break
    }
    case "practice":
      effectiveCount = requested > 0 ? Math.min(requested, basePool) : basePool
      estimatedSeconds = effectiveCount * 35
      paceNote = "~35s/Q untimed hints"
      break
  }

  return {
    mode: input.mode,
    effectiveCount,
    unitLabel,
    estimatedSeconds,
    estimatedMinutes: Math.max(effectiveCount > 0 ? 1 : 0, Math.round(estimatedSeconds / 60)),
    isCapped,
    label: formatEstimatedDuration(estimatedSeconds, isCapped),
    paceNote,
    ...(unavailableReason ? { unavailableReason } : {}),
  }
}
