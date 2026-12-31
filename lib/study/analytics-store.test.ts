import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { createLocalNdjsonStore, resolvePostgresConfig } from "./analytics-store.ts"
import type { StudyEvent } from "./study-types.ts"

describe("analytics store & provider selection", () => {
  it("appends, deduplicates, filters by subjectId, and preserves cognitive + feedback fields", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "finalist-study-test-"))
    try {
      const store = createLocalNdjsonStore(tmpDir)
      assert.equal(store.getBackendInfo().backend, "local-ndjson")

      const events: StudyEvent[] = [
        {
          id: "ev_a1",
          participantId: "p-test-0001",
          cohort: "A",
          subjectId: "hci-cs310-final",
          eventType: "session_landed",
          ts: "2026-12-29T01:00:00.000Z",
        },
        {
          id: "ev_b1",
          participantId: "p-test-0002",
          cohort: "B",
          subjectId: "data-structures",
          eventType: "run_completed",
          ts: "2026-12-29T01:05:00.000Z",
          scorePct: 86,
          meanLatencyMs: 3200,
          latencyStdMs: 910,
          hesitationIndex: 1.28,
          errorRatePct: 14,
          optionSwitchRate: 0.4,
          scaffoldingRate: 0.2,
          bestStreak: 6,
          answeredCount: 10,
        },
        {
          id: "ev_fb1",
          participantId: "p-test-0002",
          cohort: "B",
          subjectId: "hci-cs310-final",
          eventType: "study_feedback",
          ts: "2026-12-29T01:10:00.000Z",
          learningRating: 5,
          usabilityRating: 4,
          motivationRating: 5,
          downfallTags: ["timer_stress"],
          feedbackNote: "Flashcards helped before Practice!",
          triggerReason: "first_concept_done",
        },
      ]

      await store.appendEvents(events)
      await store.appendEvents([events[0]]) // duplicate id

      const all = await store.listEvents()
      assert.equal(all.length, 3)

      const run = all.find((e) => e.id === "ev_b1")
      assert.equal(run?.hesitationIndex, 1.28)
      assert.equal(run?.errorRatePct, 14)

      const fb = all.find((e) => e.id === "ev_fb1")
      assert.equal(fb?.learningRating, 5)
      assert.deepEqual(fb?.downfallTags, ["timer_stress"])

      const hciOnly = await store.listEvents({ subjectId: "hci-cs310-final" })
      assert.equal(hciOnly.length, 2)
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  it("prioritizes Neon Postgres and detects Supabase Postgres cleanly", () => {
    const neon = resolvePostgresConfig({
      NEON_DATABASE_URL: "postgresql://user:pass@ep-cool-123.us-east-2.aws.neon.tech/neondb",
    })
    assert.equal(neon?.label, "NEON POSTGRES LIVE")

    const supa = resolvePostgresConfig({
      POSTGRES_URL: "postgresql://postgres:pass@db.xyz.supabase.co:5432/postgres",
    })
    assert.equal(supa?.label, "SUPABASE POSTGRES LIVE")

    const generic = resolvePostgresConfig({
      DATABASE_URL: "postgresql://user:pass@localhost:5432/finalist",
    })
    assert.equal(generic?.label, "POSTGRES LIVE")

    assert.equal(resolvePostgresConfig({}), null)
  })
})
