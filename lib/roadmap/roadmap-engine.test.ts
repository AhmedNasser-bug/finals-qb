import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { buildSubjectRoadmap } from "./roadmap-engine.ts"
import type { FullSubjectData, RunRecord } from "../types/mold-types.ts"

function makeSubjectWithSubs(): FullSubjectData {
  return {
    id: "hci-sub-test",
    name: "HCI Sub Test",
    config: { title: "HCI Sub Test", description: "Test deck", studyGoal: "finals_prep" },
    questions: [
      { id: "q1", type: "MCQ", difficulty: "Easy", category: "gestalt", subcategory: "proximity-basics", question: "Q1", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
      { id: "q2", type: "MCQ", difficulty: "Easy", category: "gestalt", subcategory: "proximity-basics", question: "Q2", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
      { id: "q3", type: "MCQ", difficulty: "Medium", category: "gestalt", subcategory: "pragnanz-edge", question: "Q3", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
      { id: "q4", type: "MCQ", difficulty: "Hard", category: "gestalt", subcategory: "pragnanz-edge", question: "Q4", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
      { id: "q5", type: "MCQ", difficulty: "Easy", category: "ux-laws", subcategory: "hick-fitts", question: "Q5", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
      { id: "q6", type: "MCQ", difficulty: "Medium", category: "ux-laws", subcategory: "hick-fitts", question: "Q6", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
    ],
    flashcards: [{ id: "f1", term: "Hick", definition: "Log choice time", category: "ux-laws" }],
    terminology: {},
    achievements: [],
  }
}

function makeLegacyLargeCatSubject(count: number): FullSubjectData {
  return {
    id: "legacy-big",
    name: "Legacy Big",
    config: { title: "Legacy Big", description: "No subcategory field" },
    questions: Array.from({ length: count }, (_, i) => ({
      id: `ql-${i + 1}`,
      type: "MCQ" as const,
      difficulty: i % 3 === 0 ? "Easy" as const : i % 3 === 1 ? "Medium" as const : "Hard" as const,
      category: "algorithms",
      question: `Algo ${i + 1}`,
      options: [{ label: "A", text: "1" }, { label: "B", text: "2" }],
      answer: "A",
    })),
    flashcards: [],
    terminology: {},
    achievements: [],
  }
}

describe("buildSubjectRoadmap (multi-zone bite-sized)", () => {
  it("groups explicit subcategories into bite-sized level nodes followed by a Category Milestone", () => {
    const roadmap = buildSubjectRoadmap(makeSubjectWithSubs(), [], {})
    assert.equal(roadmap.zones.length, 3) // gestalt, ux-laws, final crown

    const gestaltZone = roadmap.zones[0]
    assert.equal(gestaltZone.totalLevels, 2)
    assert.equal(gestaltZone.nodes.length, 3) // 2 sub-levels + 1 category milestone
    assert.deepEqual(gestaltZone.nodes[0].questionIds, ["q1", "q2"])
    assert.equal(gestaltZone.nodes[0].subcategory, "proximity-basics")
    assert.equal(gestaltZone.nodes[2].kind, "milestone")
    assert.equal(gestaltZone.nodes[2].isBoss, true)
    assert.equal(gestaltZone.nodes[2].questionIds.length, 4)

    const lastNode = roadmap.nodes[roadmap.nodes.length - 1]
    assert.equal(lastNode.isFinal, true)
    assert.equal(lastNode.icon.id, "trophy-medal")
  })

  it("auto-slices legacy categories with >7 questions into bite-sized Bloom chunks", () => {
    const roadmap = buildSubjectRoadmap(makeLegacyLargeCatSubject(18), [], {})
    const algoZone = roadmap.zones[0]
    assert.equal(algoZone.totalLevels, 3) // 18 / 6 = 3 chunks
    assert.equal(algoZone.nodes[algoZone.nodes.length - 1].kind, "milestone")
    assert.ok(algoZone.nodes.every((n) => n.kind !== "level" || n.questionCount === 6))
  })

  it("unlocks next bite-sized level when a matching roadmapNodeId run completes", () => {
    const subject = makeSubjectWithSubs()
    const base = buildSubjectRoadmap(subject, [], {})
    const firstId = base.nodes[0].id
    const runs: RunRecord[] = [
      {
        id: "r1",
        date: "2026-12-29T00:00:00.000Z",
        mode: "practice",
        score: 90,
        correctAnswers: 2,
        totalQuestions: 2,
        timeTaken: 18,
        streak: 2,
        grade: "A+",
        selectedCategory: "gestalt",
        roadmapNodeId: firstId,
      },
    ]
    const updated = buildSubjectRoadmap(subject, runs, {})
    assert.equal(updated.nodes[0].status, "done")
    assert.equal(updated.nodes[1].status, "active")
    assert.equal(updated.activeNodeIndex, 1)
    assert.equal(updated.zones[0].completedLevels, 1)
  })

  it("handles tiny 2-question subjects safely with zero empty pools", () => {
    const tiny: FullSubjectData = {
      id: "toc",
      name: "ToC",
      config: { title: "ToC", description: "Tiny" },
      questions: [
        { id: "t1", type: "MCQ", difficulty: "Easy", category: "dfa", question: "D1", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
        { id: "t2", type: "MCQ", difficulty: "Hard", category: "pumping", question: "P1", options: [{ label: "A", text: "1" }, { label: "B", text: "2" }], answer: "A" },
      ],
      flashcards: [],
      terminology: {},
      achievements: [],
    }
    const roadmap = buildSubjectRoadmap(tiny, [], {})
    assert.ok(roadmap.nodes.length >= 3)
    assert.ok(roadmap.nodes.every((n) => n.recommendedMode !== "flashcards"))
    assert.ok(roadmap.nodes.every((n) => n.questionCount >= 1))
  })

  it("does not unlock a level door when a run is quit early (e.g. 1 of 5 answered)", () => {
    const subject = makeSubjectWithSubs()
    const base = buildSubjectRoadmap(subject, [], {})
    const firstId = base.nodes[0].id
    const partialQuitRuns: RunRecord[] = [
      {
        id: "r-quit",
        date: "2026-12-29T00:00:00.000Z",
        mode: "practice",
        score: 100,
        correctAnswers: 1,
        totalQuestions: 5,
        answeredQuestions: 1,
        timeTaken: 9,
        streak: 1,
        grade: "S+",
        selectedCategory: "gestalt",
        roadmapNodeId: firstId,
      },
    ]
    const updated = buildSubjectRoadmap(subject, partialQuitRuns, {})
    assert.equal(updated.nodes[0].status, "active")
    assert.equal(updated.zones[0].completedLevels, 0)
  })
})
