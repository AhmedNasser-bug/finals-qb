import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { buildSubjectRoadmap } from "./roadmap-engine.ts"
import type { FullSubjectData, RunRecord } from "../types/mold-types.ts"

function makeSubject(categories: string[], withFlashcards = true): FullSubjectData {
  const questions = categories.flatMap((cat, ci) =>
    [0, 1].map((qi) => ({
      id: `q-${ci}-${qi}`,
      type: "MCQ" as const,
      difficulty: "Medium" as const,
      category: cat,
      question: `Question ${ci}-${qi}`,
      options: [
        { label: "A", text: "One" },
        { label: "B", text: "Two" },
      ],
      answer: "A",
    }))
  )

  return {
    id: "hci-test",
    name: "HCI Test",
    config: { title: "HCI Test", description: "Test deck", studyGoal: "finals_prep" },
    questions,
    flashcards: withFlashcards
      ? [{ id: "f1", term: "Hick", definition: "Log choice time", category: categories[0] ?? "general" }]
      : [],
    terminology: {},
    achievements: [],
  }
}

describe("buildSubjectRoadmap", () => {
  it("builds 4 to 7 milestones including Boss and Final nodes for large decks", () => {
    const subject = makeSubject(["gestalt", "basics", "display", "ux-laws", "testing", "mobile"])
    const roadmap = buildSubjectRoadmap(subject, [], {})

    assert.ok(roadmap.nodes.length >= 4 && roadmap.nodes.length <= 7)
    assert.equal(roadmap.nodes[roadmap.nodes.length - 2].isBoss, true)
    assert.equal(roadmap.nodes[roadmap.nodes.length - 1].isFinal, true)
    assert.equal(roadmap.nodes[roadmap.nodes.length - 1].icon.id, "trophy-medal")
    assert.equal(roadmap.activeNodeIndex, 0)
    assert.equal(roadmap.nodes[0].status, "active")
  })

  it("handles tiny 1-category subjects with 4 valid milestones", () => {
    const tiny = makeSubject(["automata"], false)
    const roadmap = buildSubjectRoadmap(tiny, [], {})

    assert.equal(roadmap.nodes.length, 4)
    assert.ok(roadmap.nodes.every((n) => n.recommendedMode !== "flashcards"))
    assert.ok(roadmap.nodes.every((n) => n.avatarCallout.length > 0))
  })

  it("marks nodes done from high recall or matching run records and advances active node", () => {
    const subject = makeSubject(["gestalt", "basics", "display"])
    const runs: RunRecord[] = [
      {
        id: "r1",
        date: "2026-12-28T10:00:00.000Z",
        mode: "practice",
        score: 88,
        correctAnswers: 7,
        totalQuestions: 8,
        timeTaken: 60,
        streak: 4,
        grade: "A",
        selectedCategory: "gestalt",
      },
    ]
    const roadmap = buildSubjectRoadmap(subject, runs, { basics: 85, display: 52 })

    assert.equal(roadmap.nodes[0].status, "done")
    assert.equal(roadmap.nodes[1].status, "done")
    assert.equal(roadmap.nodes[2].status, "active")
    assert.equal(roadmap.activeNodeIndex, 2)
    assert.match(roadmap.nodes[2].avatarCallout, /52%/)
    assert.ok(roadmap.readinessPct > 0)
  })

  it("adapts mood pools across concept_journey vs quick_drill presets", () => {
    const subject = makeSubject(["a", "b", "c", "d"])
    const concept = buildSubjectRoadmap(subject, [], {}, { preset: "concept_journey" })
    const drill = buildSubjectRoadmap(subject, [], {}, { preset: "quick_drill" })

    const conceptChill = concept.nodes.filter((n) => n.mood === "chill").length
    const drillTimedOrAgg = drill.nodes.filter(
      (n) => n.mood === "timed" || n.mood === "aggressive"
    ).length
    assert.ok(conceptChill >= 4)
    assert.ok(drillTimedOrAgg >= 4)
  })
})
