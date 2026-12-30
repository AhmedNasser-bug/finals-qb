import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { assignCohortFromParticipantId, parseCohortParam, resolveStudyCohort } from "./study-cohort.ts"
import { StudyEventSchema } from "./study-types.ts"

describe("study cohort and zero-PII schema", () => {
  it("parses ?ab=A and ?ab=B overrides case-insensitively", () => {
    assert.equal(parseCohortParam("?subject=hci&ab=B"), "B")
    assert.equal(parseCohortParam("ab=a"), "A")
    assert.equal(parseCohortParam("?ab=Z"), null)
    assert.equal(parseCohortParam(""), null)
  })

  it("defaults resolveStudyCohort to Roadmap (B) unless ?ab=A is explicit", () => {
    const prevWindow = (globalThis as { window?: unknown }).window
    try {
      ;(globalThis as { window?: unknown }).window = {
        localStorage: {
          getItem: (key: string) => (key === "finalist_study_cohort_v1" ? "A" : null),
          setItem: () => {},
        },
      }
      assert.equal(resolveStudyCohort(""), "B")
      assert.equal(resolveStudyCohort("?subject=hci"), "B")
      assert.equal(resolveStudyCohort("?ab=B"), "B")
      assert.equal(resolveStudyCohort("?subject=hci&ab=A"), "A")
    } finally {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window
      } else {
        ;(globalThis as { window?: unknown }).window = prevWindow
      }
    }
  })

  it("assigns cohorts deterministically with roughly balanced split", () => {
    const pid = "participant-fixed-001"
    assert.equal(assignCohortFromParticipantId(pid), assignCohortFromParticipantId(pid))

    let aCount = 0
    let bCount = 0
    for (let i = 0; i < 200; i++) {
      const c = assignCohortFromParticipantId(`p-${i}-uuid-sample`)
      if (c === "A") aCount++
      else bCount++
    }
    assert.ok(aCount > 60 && bCount > 60, `Expected balanced split, got A=${aCount} B=${bCount}`)
  })

  it("strips unknown PII fields from StudyEventSchema", () => {
    const parsed = StudyEventSchema.safeParse({
      id: "ev_12345",
      participantId: "anon-uuid-12345",
      cohort: "B",
      subjectId: "hci-cs310-final",
      eventType: "run_completed",
      ts: "2026-12-29T00:00:00.000Z",
      scorePct: 84,
      email: "leak@example.com",
      fullName: "Secret Student",
      answerText: "Should never persist",
    })
    assert.equal(parsed.success, true)
    if (parsed.success) {
      assert.equal("email" in parsed.data, false)
      assert.equal("fullName" in parsed.data, false)
      assert.equal("answerText" in parsed.data, false)
      assert.equal(parsed.data.scorePct, 84)
    }
  })

  it("rejects out-of-bounds scorePct and invalid event types", () => {
    const bad = StudyEventSchema.safeParse({
      id: "ev_bad",
      participantId: "anon-uuid-12345",
      cohort: "A",
      subjectId: "hci",
      eventType: "not_real",
      ts: "2026-12-29T00:00:00.000Z",
    })
    assert.equal(bad.success, false)

    const badScore = StudyEventSchema.safeParse({
      id: "ev_score",
      participantId: "anon-uuid-12345",
      cohort: "A",
      subjectId: "hci",
      eventType: "run_completed",
      ts: "2026-12-29T00:00:00.000Z",
      scorePct: 140,
    })
    assert.equal(badScore.success, false)
  })
})
