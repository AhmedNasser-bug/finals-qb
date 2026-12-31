import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  computeHakeGain,
  computePedagogicalSummary,
  formatStudyCsv,
  formatStudyLatexTable,
} from "./pedagogical-metrics.ts"
import type { StudyEvent } from "./study-types.ts"

const SAMPLE_EVENTS: StudyEvent[] = [
  { id: "e1", participantId: "user-a-0001", cohort: "A", subjectId: "hci", eventType: "session_landed", ts: "2026-12-28T10:00:00.000Z" },
  { id: "e2", participantId: "user-a-0001", cohort: "A", subjectId: "hci", eventType: "first_drill_started", ts: "2026-12-28T10:00:40.000Z", durationMs: 40_000 },
  { id: "e3", participantId: "user-a-0001", cohort: "A", subjectId: "hci", eventType: "run_completed", ts: "2026-12-28T10:03:00.000Z", scorePct: 50 },
  { id: "e4", participantId: "user-a-0001", cohort: "A", subjectId: "hci", eventType: "run_completed", ts: "2026-12-28T10:09:00.000Z", scorePct: 70 },
  { id: "e5", participantId: "user-a-0002", cohort: "A", subjectId: "hci", eventType: "run_completed", ts: "2026-12-28T10:05:00.000Z", scorePct: 60 },

  { id: "e6", participantId: "user-b-0001", cohort: "B", subjectId: "hci", eventType: "session_landed", ts: "2026-12-28T11:00:00.000Z" },
  { id: "e7", participantId: "user-b-0001", cohort: "B", subjectId: "hci", eventType: "first_drill_started", ts: "2026-12-28T11:00:10.000Z", durationMs: 10_000 },
  { id: "e8", participantId: "user-b-0001", cohort: "B", subjectId: "hci", eventType: "run_completed", ts: "2026-12-28T11:02:00.000Z", scorePct: 50 },
  { id: "e9", participantId: "user-b-0001", cohort: "B", subjectId: "hci", eventType: "run_completed", ts: "2026-12-28T11:04:00.000Z", scorePct: 85 },
  { id: "e10", participantId: "user-b-0001", cohort: "B", subjectId: "hci", eventType: "milestone_unlocked", ts: "2026-12-28T11:04:01.000Z", nodeIndex: 1 },
  { id: "e11", participantId: "user-b-0002", cohort: "B", subjectId: "hci", eventType: "run_completed", ts: "2026-12-28T11:06:00.000Z", scorePct: 90 },
]

describe("pedagogical metrics aggregation", () => {
  it("computes normalized Hake gain accurately", () => {
    assert.equal(computeHakeGain(50, 80), 0.6)
    assert.equal(computeHakeGain(100, 100), 0)
  })

  it("aggregates A/B cohorts, record mastery time, progress rate, and Cohen's d", () => {
    const summary = computePedagogicalSummary(SAMPLE_EVENTS)
    assert.equal(summary.totalParticipants, 4)
    assert.equal(summary.cohorts.A.medianTimeToFirstDrillMs, 40_000)
    assert.equal(summary.cohorts.B.medianTimeToFirstDrillMs, 10_000)
    assert.equal(summary.deltas.timeToFirstDrillDeltaPct, -75)
    assert.equal(summary.cohorts.A.meanHakeGain, 0.4)
    assert.equal(summary.cohorts.B.meanHakeGain, 0.7)
    assert.equal(summary.recordMasterySec, 240)
    assert.ok(summary.deltas.cohensD !== null && summary.deltas.cohensD > 0)
  })

  it("exports valid IEEE LaTeX table and zero-PII CSV", () => {
    const summary = computePedagogicalSummary(SAMPLE_EVENTS)
    const tex = formatStudyLatexTable(summary)
    assert.match(tex, /\\begin\{table\}/)
    assert.match(tex, /tab:finalist-cognitive-feedback/)
    assert.match(tex, /Control \(A\)/)
    assert.match(tex, /Roadmap \(B\)/)

    const csv = formatStudyCsv(SAMPLE_EVENTS)
    assert.match(csv, /^id,participantId,cohort,subjectId,eventType/)
    assert.match(csv.split("\n")[0], /downfallTags,feedbackNote,triggerReason$/)
    assert.equal(csv.split("\n").length, SAMPLE_EVENTS.length + 1)
  })

  it("computes achievement effectiveness metrics accurately and handles zero events", () => {
    const empty = computePedagogicalSummary([])
    assert.equal(empty.achievements.totalUnlocks, 0)
    assert.equal(empty.achievements.secretUnlocks, 0)
    assert.equal(empty.achievements.galleryOpens, 0)
    assert.equal(empty.achievements.uniqueUnlockers, 0)
    assert.equal(empty.achievements.unlockParticipationRatePct, 0)
    assert.equal(empty.achievements.continuationRateAfterUnlockPct, null)
    assert.equal(empty.achievements.baselineContinuationRatePct, null)
    assert.equal(empty.achievements.meanRunsWithUnlock, null)
    assert.equal(empty.achievements.meanRunsWithoutUnlock, null)
    assert.equal(empty.achievements.medianTimeToFirstUnlockSec, null)

    const withAchievements: StudyEvent[] = [
      ...SAMPLE_EVENTS,
      {
        id: "ea1",
        participantId: "user-b-0001",
        cohort: "B",
        subjectId: "hci",
        eventType: "achievement_unlocked",
        achievementId: "first-run",
        isSecret: false,
        ts: "2026-12-28T11:02:10.000Z",
      },
      {
        id: "ea2",
        participantId: "user-b-0001",
        cohort: "B",
        subjectId: "hci",
        eventType: "achievement_unlocked",
        achievementId: "secret-comeback-shield",
        isSecret: true,
        ts: "2026-12-28T11:04:10.000Z",
      },
      {
        id: "ea3",
        participantId: "user-b-0001",
        cohort: "B",
        subjectId: "hci",
        eventType: "achievement_gallery_opened",
        ts: "2026-12-28T11:04:20.000Z",
      },
    ]

    const summary = computePedagogicalSummary(withAchievements)
    assert.equal(summary.achievements.totalUnlocks, 2)
    assert.equal(summary.achievements.secretUnlocks, 1)
    assert.equal(summary.achievements.galleryOpens, 1)
    assert.equal(summary.achievements.uniqueUnlockers, 1)
    assert.equal(summary.achievements.unlockParticipationRatePct, 25)
    assert.equal(summary.achievements.continuationRateAfterUnlockPct, 100)
    assert.equal(summary.achievements.baselineContinuationRatePct, 33)
    assert.equal(summary.achievements.meanRunsWithUnlock, 2)
    assert.equal(summary.achievements.meanRunsWithoutUnlock, 1.33)
    assert.equal(summary.achievements.medianTimeToFirstUnlockSec, 130)
  })

  it("aggregates mathematical cognitive telemetry and pilot feedback responses", () => {
    const events: StudyEvent[] = [
      {
        id: "ec1",
        participantId: "user-b-0001",
        cohort: "B",
        subjectId: "hci",
        eventType: "run_completed",
        ts: "2026-12-28T12:00:00.000Z",
        scorePct: 80,
        meanLatencyMs: 3000,
        latencyStdMs: 800,
        firstTouchLatencyMs: 1400,
        hesitationIndex: 1.2,
        latencySlopeMs: 500,
        errorRatePct: 20,
        optionSwitchRate: 0.5,
        scaffoldingRate: 0.1,
        bestStreak: 4,
      },
      {
        id: "ef1",
        participantId: "user-b-0001",
        cohort: "B",
        subjectId: "hci",
        eventType: "study_feedback",
        ts: "2026-12-28T12:02:00.000Z",
        learningRating: 5,
        usabilityRating: 4,
        motivationRating: 5,
        downfallTags: ["none_smooth"],
        feedbackNote: "Loved the 3-step start.",
        triggerReason: "first_concept_done",
      },
    ]

    const summary = computePedagogicalSummary(events)
    assert.equal(summary.cognitive.samples, 1)
    assert.equal(summary.cognitive.meanLatencyMs, 3000)
    assert.equal(summary.cognitive.meanHesitationIndex, 1.2)
    assert.equal(summary.cognitive.meanErrorRatePct, 20)
    assert.equal(summary.feedback.responses, 1)
    assert.equal(summary.feedback.meanLearningRating, 5)
    assert.equal(summary.feedback.downfallCounts.none_smooth, 1)
    assert.equal(summary.feedback.recentNotes[0].note, "Loved the 3-step start.")
  })
})
