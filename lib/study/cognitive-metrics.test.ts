import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { computeRunCognitiveMetrics, sanitizeFeedbackNote } from "./cognitive-metrics.ts"

describe("cognitive telemetry math & feedback sanitizer", () => {
  it("computes mean delay, stddev, CHI, slope, error rate, switches, and scaffolding", () => {
    const metrics = computeRunCognitiveMetrics({
      samples: [
        { firstTouchMs: 1000, decisionMs: 2000, switches: 0, isCorrect: true },
        { firstTouchMs: 1500, decisionMs: 3000, switches: 1, isCorrect: true },
        { firstTouchMs: 2000, decisionMs: 4000, switches: 2, isCorrect: false },
        { firstTouchMs: 3500, decisionMs: 6000, switches: 1, isCorrect: true },
      ],
      score: 3,
      wrongAnswers: 1,
      hintsUsed: 1,
      bestStreak: 2,
      baselineLatencyMs: 2500,
    })

    assert.equal(metrics.meanLatencyMs, 3750)
    assert.equal(metrics.latencyStdMs, 1479)
    assert.equal(metrics.firstTouchLatencyMs, 2000)
    assert.equal(metrics.hesitationIndex, 1.5)
    assert.equal(metrics.latencySlopeMs, 2500) // (4000+6000)/2 - (2000+3000)/2
    assert.equal(metrics.errorRatePct, 25)
    assert.equal(metrics.optionSwitchRate, 1)
    assert.equal(metrics.scaffoldingRate, 0.25)
    assert.equal(metrics.hintsUsed, 1)
    assert.equal(metrics.answeredCount, 4)
    assert.equal(metrics.bestStreak, 2)
  })

  it("handles empty samples safely without NaN or division by zero", () => {
    const metrics = computeRunCognitiveMetrics({
      samples: [],
      score: 0,
      wrongAnswers: 0,
      hintsUsed: 0,
      bestStreak: 0,
    })
    assert.equal(metrics.meanLatencyMs, 0)
    assert.equal(metrics.hesitationIndex, 1)
    assert.equal(metrics.errorRatePct, 0)
    assert.equal(metrics.scaffoldingRate, 0)
    assert.equal(metrics.latencySlopeMs, 0)
  })

  it("strips emails, phone numbers, excess whitespace, and caps length to 280 chars", () => {
    const dirty = "  Great roadmap! Contact me at student@university.edu or +20 100 123 4567   please.  "
    const clean = sanitizeFeedbackNote(dirty)
    assert.equal(clean.includes("@"), false)
    assert.equal(clean.includes("4567"), false)
    assert.equal(clean, "Great roadmap! Contact me at [redacted] or [redacted] please.")

    const long = "a".repeat(400)
    assert.equal(sanitizeFeedbackNote(long).length, 280)
  })
})
