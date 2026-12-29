import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  ROADMAP_ICON_STORE,
  ROADMAP_ICON_BY_ID,
  getIconsForMood,
  selectRoadmapIcon,
  type RoadmapIconId,
} from "./roadmap-icons.ts"

describe("ROADMAP_ICON_STORE", () => {
  it("contains exactly 16 unique mood-categorized icons", () => {
    assert.equal(ROADMAP_ICON_STORE.length, 16)
    const ids = new Set(ROADMAP_ICON_STORE.map((i) => i.id))
    assert.equal(ids.size, 16)
    assert.equal(getIconsForMood("chill").length, 7)
    assert.equal(getIconsForMood("timed").length, 4)
    assert.equal(getIconsForMood("aggressive").length, 4)
    assert.equal(getIconsForMood("final").length, 1)
  })

  it("maps official mode icons accurately in mode style", () => {
    assert.equal(
      selectRoadmapIcon({
        subjectId: "hci",
        preset: "finals_prep",
        nodeIndex: 0,
        mood: "chill",
        mode: "flashcards",
        style: "mode",
      }).id,
      "local-decks"
    )
    assert.equal(
      selectRoadmapIcon({
        subjectId: "hci",
        preset: "finals_prep",
        nodeIndex: 2,
        mood: "timed",
        mode: "blitz",
        style: "mode",
      }).id,
      "blitz-spark"
    )
    assert.equal(
      selectRoadmapIcon({
        subjectId: "hci",
        preset: "finals_prep",
        nodeIndex: 4,
        mood: "aggressive",
        mode: "hardcore",
        style: "mode",
      }).id,
      "hardcore-flame"
    )
    assert.equal(
      selectRoadmapIcon({
        subjectId: "hci",
        preset: "finals_prep",
        nodeIndex: 6,
        mood: "final",
        mode: "speedrun",
        style: "mix",
      }).id,
      "trophy-medal"
    )
  })

  it("prioritizes weird doodles in weird style and deduplicates usedIds", () => {
    const used = new Set<RoadmapIconId>()
    const picks: RoadmapIconId[] = []
    for (let i = 0; i < 4; i++) {
      const icon = selectRoadmapIcon({
        subjectId: "os-201",
        preset: "concept_journey",
        nodeIndex: i,
        mood: "chill",
        mode: "practice",
        style: "weird",
        usedIds: used,
      })
      assert.equal(icon.source, "doodle")
      assert.ok(!used.has(icon.id), `duplicate doodle picked: ${icon.id}`)
      used.add(icon.id)
      picks.push(icon.id)
    }
    assert.equal(picks.length, 4)
  })

  it("is deterministic for identical seed and honors manual override", () => {
    const a = selectRoadmapIcon({
      subjectId: "ds",
      preset: "quick_drill",
      nodeIndex: 2,
      mood: "timed",
      mode: "speedrun",
      style: "mix",
      rerollSeed: 3,
    })
    const b = selectRoadmapIcon({
      subjectId: "ds",
      preset: "quick_drill",
      nodeIndex: 2,
      mood: "timed",
      mode: "speedrun",
      style: "mix",
      rerollSeed: 3,
    })
    assert.equal(a.id, b.id)

    const overridden = selectRoadmapIcon({
      subjectId: "ds",
      preset: "quick_drill",
      nodeIndex: 2,
      mood: "timed",
      mode: "speedrun",
      overrideId: "rubber-duck",
    })
    assert.equal(overridden.id, ROADMAP_ICON_BY_ID["rubber-duck"].id)
  })
})
