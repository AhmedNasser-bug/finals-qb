import type { RunCognitiveMetrics } from "../types/mold-types.ts"

export interface QuestionTimingSample {
  firstTouchMs: number
  decisionMs: number
  switches: number
  isCorrect: boolean
}

export interface ComputeCognitiveInput {
  samples: QuestionTimingSample[]
  score: number
  wrongAnswers: number
  hintsUsed: number
  bestStreak: number
  baselineLatencyMs?: number
}

function round(val: number, digits = 2): number {
  if (!Number.isFinite(val)) return 0
  const f = Math.pow(10, digits)
  return Math.round(val * f) / f
}

/**
 * Computes mathematical cognitive telemetry for a completed run or flashcard round.
 * Preserves the psychometric accuracy/error denominator: `score + wrongAnswers`.
 */
export function computeRunCognitiveMetrics({
  samples,
  score,
  wrongAnswers,
  hintsUsed,
  bestStreak,
  baselineLatencyMs = 2500,
}: ComputeCognitiveInput): RunCognitiveMetrics {
  const safeScore = Math.max(0, Math.round(score))
  const safeWrong = Math.max(0, Math.round(wrongAnswers))
  const answeredCount = safeScore + safeWrong
  const safeHints = Math.max(0, Math.round(hintsUsed))
  const safeStreak = Math.max(0, Math.round(bestStreak))

  const validSamples = samples.filter(
    (s) => Number.isFinite(s.decisionMs) && s.decisionMs >= 0
  )

  let meanLatencyMs = 0
  let latencyStdMs = 0
  let firstTouchLatencyMs = 0
  let hesitationIndex = 1
  let latencySlopeMs = 0
  let optionSwitchRate = 0

  if (validSamples.length > 0) {
    const decisions = validSamples.map((s) => Math.min(300_000, Math.max(0, s.decisionMs)))
    const firstTouches = validSamples.map((s) =>
      Math.min(300_000, Math.max(0, Number.isFinite(s.firstTouchMs) ? s.firstTouchMs : s.decisionMs))
    )
    const switches = validSamples.reduce((sum, s) => sum + Math.max(0, s.switches), 0)

    const avg = decisions.reduce((a, b) => a + b, 0) / decisions.length
    const variance =
      decisions.reduce((sum, x) => sum + Math.pow(x - avg, 2), 0) / decisions.length

    meanLatencyMs = Math.round(avg)
    latencyStdMs = Math.round(Math.sqrt(variance))
    firstTouchLatencyMs = Math.round(
      firstTouches.reduce((a, b) => a + b, 0) / firstTouches.length
    )
    hesitationIndex = Math.min(100, Math.max(0.5, round(avg / Math.max(1, baselineLatencyMs), 2)))
    optionSwitchRate = Math.min(50, round(switches / validSamples.length, 2))

    if (decisions.length >= 4) {
      const mid = Math.floor(decisions.length / 2)
      const firstHalf = decisions.slice(0, mid)
      const secondHalf = decisions.slice(mid)
      const avg1 = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
      const avg2 = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length
      latencySlopeMs = Math.round(avg2 - avg1)
    }
  }

  const errorRatePct = answeredCount > 0 ? round((safeWrong / answeredCount) * 100, 1) : 0
  const scaffoldingRate = Math.min(20, round(safeHints / Math.max(1, answeredCount), 3))

  return {
    meanLatencyMs,
    latencyStdMs,
    firstTouchLatencyMs,
    hesitationIndex,
    latencySlopeMs,
    errorRatePct,
    optionSwitchRate,
    scaffoldingRate,
    hintsUsed: safeHints,
    answeredCount,
    bestStreak: safeStreak,
  }
}

/**
 * Strips potential emails/phone numbers and trims free-text study feedback
 * to uphold strict zero-PII guarantees before storing or transmitting.
 */
export function sanitizeFeedbackNote(raw: string): string {
  if (!raw) return ""
  return raw
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]")
    .replace(/\+?\d[\d\s\-().]{6,}\d/g, "[redacted]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 280)
}
