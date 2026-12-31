import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  estimateModeDuration,
  estimateSurvivalCapSeconds,
  formatEstimatedDuration,
  questionCountForTimeBudget,
} from "./mode-duration.ts"

const base = {
  requestedQuestionCount: 20,
  totalQuestions: 100,
  totalFlashcards: 24,
  hardQuestionCount: 15,
}

describe("mode duration estimator", () => {
  it("formats duration labels cleanly across ranges", () => {
    assert.equal(formatEstimatedDuration(0), "0 min")
    assert.equal(formatEstimatedDuration(42), "< 1 min")
    assert.equal(formatEstimatedDuration(42, true), "≤ 1 min")
    assert.equal(formatEstimatedDuration(1080), "~18 min")
    assert.equal(formatEstimatedDuration(300, true), "≤ 5 min")
    assert.equal(formatEstimatedDuration(3600), "~1h")
    assert.equal(formatEstimatedDuration(4500), "~1h 15m")
  })

  it("caps speedrun at 5m and blitz at 2m when timer is enabled", () => {
    const speedrun = estimateModeDuration({ ...base, mode: "speedrun", requestedQuestionCount: 40, timeLimitEnabled: true })
    assert.equal(speedrun.estimatedSeconds, 300)
    assert.equal(speedrun.isCapped, true)
    assert.equal(speedrun.label, "≤ 5 min")

    const speedrunUntimed = estimateModeDuration({ ...base, mode: "speedrun", requestedQuestionCount: 40, timeLimitEnabled: false })
    assert.equal(speedrunUntimed.estimatedSeconds, 720)
    assert.equal(speedrunUntimed.isCapped, false)

    const blitz = estimateModeDuration({ ...base, mode: "blitz", requestedQuestionCount: 30, timeLimitEnabled: true })
    assert.equal(blitz.estimatedSeconds, 120)
    assert.equal(blitz.isCapped, true)
    assert.equal(blitz.label, "≤ 2 min")
  })

  it("matches exact survival 15s->5s per-question ramp", () => {
    // 5 Qs * 15s + 5 Qs * 14s + 2 Qs * 13s = 75 + 70 + 26 = 171
    assert.equal(estimateSurvivalCapSeconds(12), 171)
    const surv = estimateModeDuration({ ...base, mode: "survival", requestedQuestionCount: 12, timeLimitEnabled: true })
    assert.equal(surv.estimatedSeconds, Math.round(171 * 0.75))
  })

  it("scales full-revision with total deck or selected category size", () => {
    const r50 = estimateModeDuration({ ...base, mode: "full-revision", totalQuestions: 50 })
    assert.equal(r50.effectiveCount, 50)
    assert.equal(r50.label, "~29 min")

    const r100 = estimateModeDuration({ ...base, mode: "full-revision", totalQuestions: 100 })
    assert.equal(r100.effectiveCount, 100)
    assert.equal(r100.label, "~58 min")

    const rCat = estimateModeDuration({ ...base, mode: "practice", requestedQuestionCount: 0, selectedCategoryCount: 12 })
    assert.equal(rCat.effectiveCount, 12)
    assert.equal(rCat.estimatedSeconds, 420)
  })

  it("falls back hardcore pool when fewer than 5 hard questions exist", () => {
    const fallback = estimateModeDuration({ ...base, mode: "hardcore", requestedQuestionCount: 0, hardQuestionCount: 2, totalQuestions: 30 })
    assert.equal(fallback.effectiveCount, 30)
    const hardOnly = estimateModeDuration({ ...base, mode: "hardcore", requestedQuestionCount: 0, hardQuestionCount: 10, totalQuestions: 30 })
    assert.equal(hardOnly.effectiveCount, 10)
    assert.equal(hardOnly.estimatedSeconds, 450)
  })

  it("marks flashcards unavailable when deck has 0 flashcards", () => {
    const empty = estimateModeDuration({ ...base, mode: "flashcards", totalFlashcards: 0 })
    assert.equal(empty.effectiveCount, 0)
    assert.equal(empty.unitLabel, "cards")
    assert.equal(empty.unavailableReason, "No flashcards in this deck")
  })

  it("computes clamped question counts for time budget pills", () => {
    assert.equal(questionCountForTimeBudget(30, 40), 0) // full 40Q deck fits (~23 min)
    assert.equal(questionCountForTimeBudget(15, 100), 25)
    assert.equal(questionCountForTimeBudget(5, 100), 10)
  })
})
