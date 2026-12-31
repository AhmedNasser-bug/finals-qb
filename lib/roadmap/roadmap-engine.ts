import type {
  FullSubjectData,
  GameModeId,
  Question,
  RunRecord,
  SetupConfig,
  StudyGoalPreset,
} from "../types/mold-types.ts"
import { formatLabel } from "../types/mold-types.ts"
import {
  selectRoadmapIcon,
  type RoadmapIconId,
  type RoadmapIconMeta,
  type RoadmapIconStyle,
  type RoadmapNodeMood,
} from "./roadmap-icons.ts"

export type RoadmapNodeStatus = "done" | "active" | "locked"
export type RoadmapNodeKind = "level" | "milestone" | "final"

export interface RoadmapNode {
  id: string
  index: number
  zoneId: string
  kind: RoadmapNodeKind
  shortTitle: string
  title: string
  subtitle: string
  categories: string[]
  subcategory: string | null
  questionIds: string[]
  questionCount: number
  recallPct: number | null
  status: RoadmapNodeStatus
  mood: RoadmapNodeMood
  isBoss: boolean
  isFinal: boolean
  recommendedMode: GameModeId
  recommendedConfig: SetupConfig
  estLabel: string
  icon: RoadmapIconMeta
  avatarCallout: string
  actionReason: string
}

export interface RoadmapZone {
  id: string
  index: number
  categoryId: string | null
  title: string
  nodes: RoadmapNode[]
  completedLevels: number
  totalLevels: number
  milestoneDone: boolean
  isFinalZone: boolean
}

export interface SubjectRoadmap {
  subjectId: string
  subjectName: string
  preset: StudyGoalPreset
  iconStyle: RoadmapIconStyle
  zones: RoadmapZone[]
  nodes: RoadmapNode[]
  activeNodeIndex: number
  completedCount: number
  totalCount: number
  completedMilestones: number
  totalMilestones: number
  readinessPct: number
}

export interface BuildRoadmapOptions {
  preset?: StudyGoalPreset
  iconStyle?: RoadmapIconStyle
  rerollSeed?: number
  iconOverrides?: Record<string, RoadmapIconId>
}

interface PresetStepSpec {
  mode: GameModeId
  mood: RoadmapNodeMood
  estLabel: string
}

const PRESET_PROFILES: Record<StudyGoalPreset, PresetStepSpec[]> = {
  finals_prep: [
    { mode: "practice", mood: "chill", estLabel: "~2 MIN" },
    { mode: "blitz", mood: "timed", estLabel: "2:00" },
    { mode: "practice", mood: "chill", estLabel: "~2 MIN" },
  ],
  concept_journey: [
    { mode: "flashcards", mood: "chill", estLabel: "~2 MIN" },
    { mode: "practice", mood: "chill", estLabel: "~3 MIN" },
    { mode: "full-revision", mood: "chill", estLabel: "~3 MIN" },
  ],
  quick_drill: [
    { mode: "blitz", mood: "timed", estLabel: "1:30" },
    { mode: "speedrun", mood: "timed", estLabel: "2:30" },
    { mode: "blitz", mood: "timed", estLabel: "1:30" },
  ],
  full_revision: [
    { mode: "full-revision", mood: "chill", estLabel: "~3 MIN" },
    { mode: "practice", mood: "chill", estLabel: "~3 MIN" },
    { mode: "speedrun", mood: "timed", estLabel: "3:00" },
  ],
}

const AUTO_PART_LABELS = [
  "Foundations",
  "Core Concepts",
  "Practice",
  "Deep Dive",
  "Applications",
  "Edge Cases",
  "Mastery",
]

const BLOOMS_ORDER: Record<string, number> = {
  remember: 1,
  recall: 1,
  knowledge: 1,
  understand: 2,
  comprehend: 2,
  comprehension: 2,
  apply: 3,
  application: 3,
  analyze: 4,
  analysis: 4,
  evaluate: 5,
  evaluation: 5,
  create: 6,
  synthesis: 6,
  easy: 1,
  medium: 3,
  hard: 5,
}

function difficultyWeight(diff?: string): number {
  if (diff === "Easy") return 1
  if (diff === "Hard") return 3
  return 2
}

function bloomsWeight(q?: Question): number {
  if (!q) return 3
  if (q.bloomsTaxonomy) {
    const key = q.bloomsTaxonomy.trim().toLowerCase()
    if (BLOOMS_ORDER[key] !== undefined) return BLOOMS_ORDER[key]
  }
  if (q.difficulty) {
    const key = q.difficulty.trim().toLowerCase()
    if (BLOOMS_ORDER[key] !== undefined) return BLOOMS_ORDER[key]
  }
  return 3
}

function getMilestoneSpec(preset: StudyGoalPreset): PresetStepSpec {
  if (preset === "concept_journey") {
    return { mode: "blitz", mood: "timed", estLabel: "2:00" }
  }
  if (preset === "quick_drill") {
    return { mode: "hardcore", mood: "aggressive", estLabel: "BOSS" }
  }
  return { mode: "survival", mood: "aggressive", estLabel: "3 LIVES" }
}

function getFinalSpec(preset: StudyGoalPreset): PresetStepSpec {
  if (preset === "quick_drill") {
    return { mode: "hardcore", mood: "final", estLabel: "FINAL SIM" }
  }
  return { mode: "speedrun", mood: "final", estLabel: "FINAL SIM" }
}

function formatPresetTitle(preset: StudyGoalPreset): string {
  return formatLabel(preset.replace(/_/g, "-"))
}

function shortLabel(text: string, maxLen = 22): string {
  const clean = text.replace(/\s*\(.*?\)\s*/g, " ").trim()
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, maxLen - 1).trim()}…`
}

interface RawUnitLevel {
  id: string
  title: string
  subcategory: string | null
  questionIds: string[]
  questionCount: number
}

interface RawCategoryZone {
  id: string
  categoryId: string
  title: string
  totalQuestions: number
  allQuestionIds: string[]
  levels: RawUnitLevel[]
  includeMilestone: boolean
}

function sliceIntoBiteSizedChunks(
  categoryId: string,
  questions: Question[],
  chunkTarget = 6
): RawUnitLevel[] {
  const sorted = [...questions].sort((a, b) => difficultyWeight(a.difficulty) - difficultyWeight(b.difficulty))
  const totalChunks = Math.ceil(sorted.length / chunkTarget)
  const size = Math.ceil(sorted.length / totalChunks)
  const levels: RawUnitLevel[] = []

  for (let i = 0; i < sorted.length; i += size) {
    const slice = sorted.slice(i, i + size)
    const partIdx = levels.length
    const suffix = AUTO_PART_LABELS[partIdx % AUTO_PART_LABELS.length]
    levels.push({
      id: `lvl-${categoryId}-p${partIdx + 1}`,
      title: `Part ${partIdx + 1} · ${suffix}`,
      subcategory: null,
      questionIds: slice.map((q) => q.id),
      questionCount: slice.length,
    })
  }
  return levels
}

function buildCategoryZones(subject: FullSubjectData): RawCategoryZone[] {
  const questions = subject.questions ?? []
  const order: string[] = []
  const grouped = new Map<string, Question[]>()

  for (const q of questions) {
    const cat = q.category?.trim() || "general"
    if (!grouped.has(cat)) {
      order.push(cat)
      grouped.set(cat, [])
    }
    grouped.get(cat)!.push(q)
  }

  if (order.length === 0) {
    return [
      {
        id: "zone-general",
        categoryId: "general",
        title: "Core Warmup",
        totalQuestions: 0,
        allQuestionIds: [],
        levels: [
          { id: "lvl-general-1", title: "Getting Started", subcategory: null, questionIds: [], questionCount: 0 },
        ],
        includeMilestone: false,
      },
    ]
  }

  return order.map((cat, zoneIdx) => {
    const catQuestions = grouped.get(cat) ?? []
    const hasExplicitSub = catQuestions.some(
      (q) => typeof q.subcategory === "string" && q.subcategory.trim() !== ""
    )

    let levels: RawUnitLevel[]
    if (hasExplicitSub) {
      const subOrder: string[] = []
      const subMap = new Map<string, Question[]>()
      for (const q of catQuestions) {
        const sub = q.subcategory?.trim() || "core-review"
        if (!subMap.has(sub)) {
          subOrder.push(sub)
          subMap.set(sub, [])
        }
        subMap.get(sub)!.push(q)
      }
      levels = subOrder.map((sub) => {
        const subQs = subMap.get(sub) ?? []
        return {
          id: `lvl-${cat}-${sub}`,
          title: formatLabel(sub),
          subcategory: sub,
          questionIds: subQs.map((q) => q.id),
          questionCount: subQs.length,
        }
      })
    } else if (catQuestions.length > 7) {
      levels = sliceIntoBiteSizedChunks(cat, catQuestions, 6)
    } else {
      levels = [
        {
          id: `lvl-${cat}-1`,
          title: formatLabel(cat),
          subcategory: null,
          questionIds: catQuestions.map((q) => q.id),
          questionCount: catQuestions.length,
        },
      ]
    }

    return {
      id: `zone-${zoneIdx + 1}-${cat}`,
      categoryId: cat,
      title: formatLabel(cat),
      totalQuestions: catQuestions.length,
      allQuestionIds: catQuestions.map((q) => q.id),
      levels,
      includeMilestone: catQuestions.length >= 4 || levels.length >= 2,
    }
  })
}

function hasCompletedRun(
  nodeId: string,
  kind: RoadmapNodeKind,
  categoryId: string | null,
  runs: RunRecord[]
): boolean {
  if (runs.length === 0) return false
  for (const run of runs) {
    if (run.roadmapNodeId && run.roadmapNodeId === nodeId && run.score >= 60) {
      const answeredEnough =
        typeof run.answeredQuestions !== "number" ||
        run.totalQuestions <= 0 ||
        run.answeredQuestions >= Math.ceil(run.totalQuestions * 0.8)
      if (answeredEnough) {
        return true
      }
    }
    if (
      kind === "final" &&
      (run.mode === "speedrun" || run.mode === "hardcore") &&
      run.score >= 80 &&
      run.totalQuestions >= 5
    ) {
      return true
    }
    if (
      kind === "milestone" &&
      categoryId &&
      run.selectedCategory === categoryId &&
      (run.mode === "survival" || run.mode === "hardcore" || run.mode === "blitz") &&
      run.score >= 70
    ) {
      return true
    }
  }
  return false
}

function buildAvatarCallout(
  title: string,
  mode: GameModeId,
  mood: RoadmapNodeMood,
  qCount: number,
  recallPct: number | null,
  kind: RoadmapNodeKind,
  zoneTitle: string
): string {
  const modeText = formatLabel(mode)
  if (kind === "final") {
    return `Final Exam Gate! Beat ${modeText} at 80%+ to crown the entire course.`
  }
  if (kind === "milestone") {
    return `Category Milestone for ${zoneTitle}! Pass ${modeText} (${qCount} Qs) to prove you own this chapter.`
  }
  if (mode === "flashcards") {
    return `Warm up on ${qCount} concept ${qCount === 1 ? "flashcard" : "flashcards"} before practicing.`
  }
  if (recallPct !== null && recallPct > 0 && recallPct < 70) {
    return `${title} slipped to ${recallPct}%. One bite-sized ${qCount}-Q ${modeText} run locks it in.`
  }
  if (mood === "chill") {
    return `Bite-sized warmup: ${title} (${qCount} Qs in ${modeText}) — zero timer stress.`
  }
  return `Quick ${qCount}-Q sprint on ${title} (${modeText}) — grab your momentum!`
}

function buildActionReason(
  mode: GameModeId,
  mood: RoadmapNodeMood,
  recallPct: number | null,
  preset: StudyGoalPreset,
  kind: RoadmapNodeKind,
  qCount: number
): string {
  if (kind === "final") return "Full syllabus dress rehearsal for exam day."
  if (kind === "milestone") return `Clears the full category milestone (${qCount} mixed questions).`
  if (mode === "flashcards") {
    return `Warm up on ${qCount} concept ${qCount === 1 ? "flashcard" : "flashcards"} before practicing.`
  }
  if (recallPct !== null && recallPct > 0 && recallPct < 70) {
    return `Recall dipped to ${recallPct}% — bite-sized ${qCount}-Q recovery.`
  }
  if (recallPct !== null && recallPct >= 80) {
    return `Strong recall (${recallPct}%). Keep moving toward the milestone!`
  }
  const presetLabel = formatPresetTitle(preset)
  return mood === "chill"
    ? `Guided from ${presetLabel} — calm ${qCount}-Q sub-topic.`
    : `Guided from ${presetLabel} — focused ${qCount}-Q sprint.`
}

/**
 * Pure builder creating a spacious multi-zone roadmap where:
 * - Every Category becomes its own RoadmapZone
 * - Every Subcategory (or auto-sliced Bloom chunk for legacy decks) is a bite-sized level (4-8 Qs)
 * - Completing a category's levels culminates in a Category Milestone Boss Door
 * - The journey ends at the Final Exam Crown Gate
 */
export function buildSubjectRoadmap(
  subject: FullSubjectData,
  runs: RunRecord[] = [],
  recallabilityMap: Record<string, number> = {},
  options: BuildRoadmapOptions = {}
): SubjectRoadmap {
  const preset: StudyGoalPreset =
    options.preset ?? subject.config.studyGoal ?? "finals_prep"
  const iconStyle: RoadmapIconStyle = options.iconStyle ?? "mix"
  const rerollSeed = options.rerollSeed ?? 0
  const iconOverrides = options.iconOverrides ?? {}

  const rawZones = buildCategoryZones(subject)
  const totalQuestions = subject.questions?.length ?? 0
  const hasFlashcards = (subject.flashcards?.length ?? 0) > 0
  const profile = PRESET_PROFILES[preset] ?? PRESET_PROFILES.finals_prep
  const usedIds = new Set<RoadmapIconId>()

  const questionById = new Map((subject.questions ?? []).map((q) => [q.id, q]))

  interface DraftNode {
    id: string
    zoneIdx: number
    zoneId: string
    zoneTitle: string
    categoryId: string | null
    kind: RoadmapNodeKind
    title: string
    shortTitle?: string
    subcategory: string | null
    questionIds: string[]
    questionCount: number
    recallPct: number | null
    spec: PresetStepSpec
    completed: boolean
  }

  const drafts: DraftNode[] = []

  rawZones.forEach((z, zoneIdx) => {
    const recallRaw = recallabilityMap[z.categoryId]
    const recallPct =
      typeof recallRaw === "number" && Number.isFinite(recallRaw) ? Math.round(recallRaw) : null

    if (zoneIdx === 0) {
      const sortedCatIds = [...z.allQuestionIds].sort(
        (a, b) => bloomsWeight(questionById.get(a)) - bloomsWeight(questionById.get(b))
      )
      const matchingCards = (subject.flashcards ?? []).filter((c) => c.category === z.categoryId)
      const fcPool =
        matchingCards.length > 0 ? matchingCards : (subject.flashcards ?? []).slice(0, 6)
      const hasFc = fcPool.length > 0

      const fcId = `lvl-${z.categoryId}-flashcards`
      const fallbackQIds = sortedCatIds.slice(0, Math.min(5, sortedCatIds.length))
      drafts.push({
        id: fcId,
        zoneIdx,
        zoneId: z.id,
        zoneTitle: z.title,
        categoryId: z.categoryId,
        kind: "level",
        title: hasFc ? `${z.title} Flashcards` : `${z.title} Warm-Up`,
        shortTitle: hasFc ? "Concept Flashcards" : "Concept Warm-Up",
        subcategory: null,
        questionIds: hasFc ? [] : fallbackQIds,
        questionCount: hasFc ? fcPool.length : Math.max(fallbackQIds.length, 1),
        recallPct,
        spec: hasFc
          ? { mode: "flashcards", mood: "chill", estLabel: "~2 MIN" }
          : { mode: "practice", mood: "chill", estLabel: "~2 MIN" },
        completed: hasCompletedRun(fcId, "level", z.categoryId, runs),
      })

      const pracId = `lvl-${z.categoryId}-practice`
      drafts.push({
        id: pracId,
        zoneIdx,
        zoneId: z.id,
        zoneTitle: z.title,
        categoryId: z.categoryId,
        kind: "level",
        title: `${z.title} Practice`,
        shortTitle: "Concept Practice",
        subcategory: null,
        questionIds: sortedCatIds,
        questionCount: Math.max(z.totalQuestions, 1),
        recallPct,
        spec: { mode: "practice", mood: "chill", estLabel: "~3 MIN" },
        completed: hasCompletedRun(pracId, "level", z.categoryId, runs),
      })

      const milestoneId = `milestone-${z.categoryId}`
      drafts.push({
        id: milestoneId,
        zoneIdx,
        zoneId: z.id,
        zoneTitle: z.title,
        categoryId: z.categoryId,
        kind: "milestone",
        title: `${z.title} Survival Test`,
        shortTitle: "Survival Test",
        subcategory: null,
        questionIds: sortedCatIds,
        questionCount: Math.max(z.totalQuestions, 1),
        recallPct,
        spec: { mode: "survival", mood: "aggressive", estLabel: "3 LIVES" },
        completed:
          hasCompletedRun(milestoneId, "milestone", z.categoryId, runs) ||
          (recallPct !== null && recallPct >= 85),
      })
      return
    }

    z.levels.forEach((lvl, lvlIdx) => {
      const rawSpec = profile[(zoneIdx + lvlIdx) % profile.length]
      const effectiveMode: GameModeId =
        rawSpec.mode === "flashcards" && !hasFlashcards ? "practice" : rawSpec.mode

      drafts.push({
        id: lvl.id,
        zoneIdx,
        zoneId: z.id,
        zoneTitle: z.title,
        categoryId: z.categoryId,
        kind: "level",
        title: lvl.title,
        subcategory: lvl.subcategory,
        questionIds: lvl.questionIds,
        questionCount: lvl.questionCount,
        recallPct,
        spec: { ...rawSpec, mode: effectiveMode },
        completed: hasCompletedRun(lvl.id, "level", z.categoryId, runs),
      })
    })

    if (z.includeMilestone) {
      const milestoneId = `milestone-${z.categoryId}`
      const mSpec = getMilestoneSpec(preset)
      drafts.push({
        id: milestoneId,
        zoneIdx,
        zoneId: z.id,
        zoneTitle: z.title,
        categoryId: z.categoryId,
        kind: "milestone",
        title: `${z.title} Milestone`,
        subcategory: null,
        questionIds: z.allQuestionIds,
        questionCount: z.totalQuestions,
        recallPct,
        spec: mSpec,
        completed:
          hasCompletedRun(milestoneId, "milestone", z.categoryId, runs) ||
          (recallPct !== null && recallPct >= 85),
      })
    }
  })

  // Final Exam Crown Zone
  const finalZoneIdx = rawZones.length
  const finalZoneId = `zone-final-${subject.id}`
  const finalId = `final-${subject.id}`
  const finalSpec = getFinalSpec(preset)
  drafts.push({
    id: finalId,
    zoneIdx: finalZoneIdx,
    zoneId: finalZoneId,
    zoneTitle: "Final Exam",
    categoryId: null,
    kind: "final",
    title: "Final Exam Sim",
    subcategory: null,
    questionIds: [],
    questionCount: Math.min(40, Math.max(totalQuestions, 1)),
    recallPct: null,
    spec: finalSpec,
    completed: hasCompletedRun(finalId, "final", null, runs),
  })

  const firstIncomplete = drafts.findIndex((d) => !d.completed)
  const activeNodeIndex =
    firstIncomplete === -1 ? Math.max(0, drafts.length - 1) : firstIncomplete

  const allNodes: RoadmapNode[] = drafts.map((d, index) => {
    const isBoss = d.kind === "milestone"
    const isFinal = d.kind === "final"
    const status: RoadmapNodeStatus = d.completed
      ? "done"
      : index === activeNodeIndex
        ? "active"
        : "locked"

    const icon = selectRoadmapIcon({
      subjectId: subject.id,
      preset,
      nodeIndex: index,
      mood: d.spec.mood,
      mode: d.spec.mode,
      style: iconStyle,
      rerollSeed,
      usedIds,
      overrideId: iconOverrides[d.id] ?? null,
    })
    usedIds.add(icon.id)

    const countTarget = isFinal
      ? Math.min(40, Math.max(totalQuestions, 1))
      : Math.max(d.questionCount, 1)

    const recommendedConfig: SetupConfig = {
      timeLimitEnabled: d.spec.mood !== "chill",
      hintsEnabled: d.spec.mood === "chill",
      questionCount: countTarget,
      selectedCategory: isFinal ? null : d.categoryId,
      selectedSubcategory: d.subcategory,
      ...(d.questionIds.length > 0 ? { questionIds: d.questionIds } : {}),
    }

    const subtitle = isFinal
      ? `${countTarget} Qs · Full deck`
      : isBoss
        ? `${countTarget} Qs · Category Milestone`
        : d.spec.mode === "flashcards"
          ? `${countTarget} ${countTarget === 1 ? "card" : "cards"} · Flashcards`
          : `${countTarget} Qs · ${formatLabel(d.spec.mode)}`

    return {
      id: d.id,
      index,
      zoneId: d.zoneId,
      kind: d.kind,
      shortTitle: d.shortTitle ?? shortLabel(d.title, isBoss ? 30 : 28),
      title: d.title,
      subtitle,
      categories: d.categoryId ? [d.categoryId] : [],
      subcategory: d.subcategory,
      questionIds: d.questionIds,
      questionCount: d.questionCount,
      recallPct: d.recallPct,
      status,
      mood: d.spec.mood,
      isBoss,
      isFinal,
      recommendedMode: d.spec.mode,
      recommendedConfig,
      estLabel: d.spec.estLabel,
      icon,
      avatarCallout: buildAvatarCallout(
        d.title,
        d.spec.mode,
        d.spec.mood,
        countTarget,
        d.recallPct,
        d.kind,
        d.zoneTitle
      ),
      actionReason: buildActionReason(
        d.spec.mode,
        d.spec.mood,
        d.recallPct,
        preset,
        d.kind,
        countTarget
      ),
    }
  })

  // Group flat nodes back into ordered RoadmapZone objects
  const zones: RoadmapZone[] = rawZones.map((rz, idx) => {
    const zNodes = allNodes.filter((n) => n.zoneId === rz.id)
    const levelsOnly = zNodes.filter((n) => n.kind === "level")
    const milestoneNode = zNodes.find((n) => n.kind === "milestone")
    return {
      id: rz.id,
      index: idx,
      categoryId: rz.categoryId,
      title: rz.title,
      nodes: zNodes,
      completedLevels: levelsOnly.filter((n) => n.status === "done").length,
      totalLevels: levelsOnly.length,
      milestoneDone: milestoneNode ? milestoneNode.status === "done" : levelsOnly.every((n) => n.status === "done"),
      isFinalZone: false,
    }
  })

  const finalNodes = allNodes.filter((n) => n.zoneId === finalZoneId)
  zones.push({
    id: finalZoneId,
    index: rawZones.length,
    categoryId: null,
    title: "Final Exam Crown",
    nodes: finalNodes,
    completedLevels: finalNodes.filter((n) => n.status === "done").length,
    totalLevels: finalNodes.length,
    milestoneDone: finalNodes.every((n) => n.status === "done"),
    isFinalZone: true,
  })

  const completedCount = allNodes.filter((n) => n.status === "done").length
  const totalCount = allNodes.length
  const milestoneNodes = allNodes.filter((n) => n.kind === "milestone" || n.kind === "final")
  const completedMilestones = milestoneNodes.filter((n) => n.status === "done").length
  const totalMilestones = milestoneNodes.length

  const recallValues = rawZones
    .map((z) => recallabilityMap[z.categoryId])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v))
  const avgRecall =
    recallValues.length > 0
      ? recallValues.reduce((s, n) => s + n, 0) / recallValues.length
      : 0
  const progressRatio = totalCount > 0 ? completedCount / totalCount : 0
  const readinessPct = Math.round(
    Math.min(100, Math.max(0, avgRecall * 0.45 + progressRatio * 100 * 0.55))
  )

  return {
    subjectId: subject.id,
    subjectName: subject.name,
    preset,
    iconStyle,
    zones,
    nodes: allNodes,
    activeNodeIndex,
    completedCount,
    totalCount,
    completedMilestones,
    totalMilestones,
    readinessPct,
  }
}
