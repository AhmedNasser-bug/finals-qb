import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { createLocalNdjsonStore } from "./analytics-store.ts"
import type { StudyEvent } from "./study-types.ts"

describe("local NDJSON analytics fallback store", () => {
  it("appends, deduplicates, filters by subjectId, and cleans up", async () => {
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
        },
      ]

      await store.appendEvents(events)
      await store.appendEvents([events[0]]) // duplicate id

      const all = await store.listEvents()
      assert.equal(all.length, 2)

      const hciOnly = await store.listEvents({ subjectId: "hci-cs310-final" })
      assert.equal(hciOnly.length, 1)
      assert.equal(hciOnly[0].id, "ev_a1")
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
