import type {
  FullSubjectData,
  GameModeId,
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

export interface RoadmapNode {
  id: string
  index: number
  shortTitle: string
  title: string
  subtitle: string
  categories: string[]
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

export interface SubjectRoadmap {
  subjectId: string
  subjectName: string
  preset: StudyGoalPreset
  iconStyle: RoadmapIconStyle
  nodes: RoadmapNode[]
  activeNodeIndex: number
  completedCount: number
  totalCount: number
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
    { mode: "flashcards", mood: "chill", estLabel: "~3 MIN" },
    { mode: "practice", mood: "chill", estLabel: "~4 MIN" },
    { mode: "blitz", mood: "timed", estLabel: "2:00" },
    { mode: "speedrun", mood: "timed", estLabel: "5:00" },
    { mode: "practice", mood: "chill", estLabel: "~4 MIN" },
  ],
  concept_journey: [
    { mode: "flashcards", mood: "chill", estLabel: "~4 MIN" },
    { mode: "practice", mood: "chill", estLabel: "~5 MIN" },
    { mode: "full-revision", mood: "chill", estLabel: "~6 MIN" },
    { mode: "practice", mood: "chill", estLabel: "~5 MIN" },
    { mode: "flashcards", mood: "chill", estLabel: "~3 MIN" },
  ],
  quick_drill: [
    { mode: "flashcards", mood: "chill", estLabel: "~1 MIN" },
    { mode: "blitz", mood: "timed", estLabel: "2:00" },
    { mode: "speedrun", mood: "timed", estLabel: "5:00" },
    { mode: "blitz", mood: "timed", estLabel: "2:00" },
    { mode: "survival", mood: "aggressive", estLabel: "3 LIVES" },
  ],
  full_revision: [
    { mode: "full-revision", mood: "chill", estLabel: "~6 MIN" },
    { mode: "practice", mood: "chill", estLabel: "~5 MIN" },
    { mode: "full-revision", mood: "chill", estLabel: "~6 MIN" },
    { mode: "speedrun", mood: "timed", estLabel: "5:00" },
    { mode: "practice", mood: "chill", estLabel: "~4 MIN" },
  ],
}

function getBossSpec(preset: StudyGoalPreset): PresetStepSpec {
  if (preset === "concept_journey") {
    return { mode: "blitz", mood: "timed", estLabel: "2:00" }
  }
  if (preset === "quick_drill") {
    return { mode: "hardcore", mood: "aggressive", estLabel: "15 QS" }
  }
  return { mode: "survival", mood: "aggressive", estLabel: "3 LIVES" }
}

function getFinalSpec(preset: StudyGoalPreset): PresetStepSpec {
  if (preset === "quick_drill") {
    return { mode: "hardcore", mood: "final", estLabel: "FINAL SIM" }
  }
  return { mode: "speedrun", mood: "final", estLabel: "FINAL SIM" }
}

function truncateShort(title: string, stepNum: number): string {
  const cleaned = title.replace(/\s*\(.*?\)\s*/g, " ").trim()
  const words = cleaned.split(/\s+/).filter(Boolean)
  const core = words.slice(0, 2).join(" ")
  const clipped = core.length > 13 ? `${core.slice(0, 12).trim()}…` : core
  return `${stepNum}. ${clipped || "Unit"}`
}

interface RawCluster {
  id: string
  title: string
  categories: string[]
  questionCount: number
}

function buildCategoryClusters(
  subject: FullSubjectData,
  maxChapters: number
): RawCluster[] {
  const counts = new Map<string, number>()
  const order: string[] = []
  for (const q of subject.questions ?? []) {
    const cat = q.category?.trim() || "general"
    if (!counts.has(cat)) {
      order.push(cat)
      counts.set(cat, 0)
    }
    counts.set(cat, (counts.get(cat) ?? 0) + 1)
  }

  if (order.length === 0) {
    return [
      { id: "core-1", title: "Core Warmup", categories: [], questionCount: 0 },
      { id: "core-2", title: "Key Drills", categories: [], questionCount: 0 },
    ]
  }

  // Tiny subjects (1 category): still produce 2 progressive chapter stages so total roadmap is 4 nodes.
  if (order.length === 1) {
    const cat = order[0]
    const total = counts.get(cat) ?? 0
    const label = formatLabel(cat)
    return [
      { id: `ch-1-${cat}`, title: `${label} Basics`, categories: [cat], questionCount: total },
      { id: `ch-2-${cat}`, title: `${label} Drill`, categories: [cat], questionCount: total },
    ]
  }

  if (order.length <= maxChapters) {
    return order.map((cat, idx) => ({
      id: `ch-${idx + 1}-${cat}`,
      title: formatLabel(cat),
      categories: [cat],
      questionCount: counts.get(cat) ?? 0,
    }))
  }

  // Group evenly into maxChapters buckets preserving deck order.
  const clusters: RawCluster[] = []
  const chunkSize = Math.ceil(order.length / maxChapters)
  for (let i = 0; i < order.length; i += chunkSize) {
    const slice = order.slice(i, i + chunkSize)
    const questionCount = slice.reduce((sum, c) => sum + (counts.get(c) ?? 0), 0)
    const lead = formatLabel(slice[0])
    const title = slice.length > 1 ? `${lead} +${slice.length - 1}` : lead
    clusters.push({
      id: `ch-${clusters.length + 1}-${slice[0]}`,
      title,
      categories: slice,
      questionCount,
    })
  }
  return clusters
}

function averageRecallForCategories(
  categories: string[],
  recallabilityMap: Record<string, number>
): number | null {
  if (categories.length === 0) return null
  const vals = categories
    .map((c) => recallabilityMap[c])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v))
  if (vals.length === 0) return null
  const avg = vals.reduce((s, n) => s + n, 0) / vals.length
  return Math.round(avg)
}

function hasNodeRunCompletion(
  nodeId: string,
  categories: string[],
  isBoss: boolean,
  isFinal: boolean,
  runs: RunRecord[]
): boolean {
  if (runs.length === 0) return false
  for (const run of runs) {
    if (run.roadmapNodeId && run.roadmapNodeId === nodeId && run.score >= 60) {
      return true
    }
    if (isFinal && (run.mode === "speedrun" || run.mode === "hardcore") && run.score >= 80 && run.totalQuestions >= 5) {
      return true
    }
    if (isBoss && (run.mode === "survival" || run.mode === "hardcore" || run.mode === "blitz") && run.score >= 70) {
      return true
    }
    if (!isBoss && !isFinal && run.selectedCategory && categories.includes(run.selectedCategory) && run.score >= 65) {
      return true
    }
  }
  return false
}

function buildAvatarCallout(
  nodeTitle: string,
  mode: GameModeId,
  mood: RoadmapNodeMood,
  recallPct: number | null,
  isBoss: boolean,
  isFinal: boolean
): string {
  const modeText = formatLabel(mode)
  if (isFinal) {
    return `Final door ahead! Run ${modeText} and hit 80%+ to crown this deck.`
  }
  if (isBoss) {
    return `Boss gate unlocked! Test your nerve in ${modeText}.`
  }
  if (recallPct !== null && recallPct > 0 && recallPct < 70) {
    return `${nodeTitle} slipped to ${recallPct}%. One quick ${modeText} run locks it back in.`
  }
  if (mood === "chill") {
    return `Start easy with ${nodeTitle} in ${modeText} — zero timer stress.`
  }
  return `Next stop: ${nodeTitle}! Hit START for a snappy ${modeText} sprint.`
}

function buildActionReason(
  mood: RoadmapNodeMood,
  recallPct: number | null,
  preset: StudyGoalPreset,
  isBoss: boolean,
  isFinal: boolean
): string {
  if (isFinal) return "Full syllabus dress rehearsal for exam confidence."
  if (isBoss) return "Mixed-topic checkpoint combining core chapters."
  if (recallPct !== null && recallPct > 0 && recallPct < 70) {
    return `Recall dipped to ${recallPct}% — high-yield recovery stop.`
  }
  if (recallPct !== null && recallPct >= 80) {
    return `Strong recall (${recallPct}%). Ready for speed or next door.`
  }
  const presetLabel = formatLabel(preset.replace(/_/g, "-"))
  if (mood === "chill") {
    return `Guided from ${presetLabel} — low-friction warmup.`
  }
  return `Guided from ${presetLabel} — timed recall lock-in.`
}

/**
 * Pure builder turning any FullSubjectData + user runs + SM-2 category recallability
 * into a 4-to-7 milestone Fancy Pants Mastery Roadmap.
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

  const clusters = buildCategoryClusters(subject, 5)
  const totalQuestions = subject.questions?.length ?? 0
  const hasFlashcards = (subject.flashcards?.length ?? 0) > 0
  const profile = PRESET_PROFILES[preset] ?? PRESET_PROFILES.finals_prep
  const usedIds = new Set<RoadmapIconId>()

  const draftNodes: Array<{
    id: string
    title: string
    shortTitle: string
    categories: string[]
    questionCount: number
    recallPct: number | null
    isBoss: boolean
    isFinal: boolean
    spec: PresetStepSpec
    completed: boolean
  }> = []

  clusters.forEach((cluster, idx) => {
    const rawSpec = profile[idx % profile.length]
    const effectiveMode: GameModeId =
      rawSpec.mode === "flashcards" && !hasFlashcards ? "practice" : rawSpec.mode
    const recallPct = averageRecallForCategories(cluster.categories, recallabilityMap)
    const completed =
      hasNodeRunCompletion(cluster.id, cluster.categories, false, false, runs) ||
      (recallPct !== null && recallPct >= 80)

    draftNodes.push({
      id: cluster.id,
      title: cluster.title,
      shortTitle: truncateShort(cluster.title, idx + 1),
      categories: cluster.categories,
      questionCount: cluster.questionCount,
      recallPct,
      isBoss: false,
      isFinal: false,
      spec: { ...rawSpec, mode: effectiveMode },
      completed,
    })
  })

  // Boss Mock milestone
  const bossIdx = draftNodes.length
  const bossId = `boss-${subject.id}`
  const bossSpec = getBossSpec(preset)
  draftNodes.push({
    id: bossId,
    title: "Midterm Boss Mock",
    shortTitle: `${bossIdx + 1}. Boss`,
    categories: [],
    questionCount: Math.min(20, Math.max(totalQuestions, 1)),
    recallPct: null,
    isBoss: true,
    isFinal: false,
    spec: bossSpec,
    completed: hasNodeRunCompletion(bossId, [], true, false, runs),
  })

  // Final Exam Sim milestone
  const finalIdx = draftNodes.length
  const finalId = `final-${subject.id}`
  const finalSpec = getFinalSpec(preset)
  draftNodes.push({
    id: finalId,
    title: "Final Exam Sim",
    shortTitle: `${finalIdx + 1}. Final`,
    categories: [],
    questionCount: Math.min(40, Math.max(totalQuestions, 1)),
    recallPct: null,
    isBoss: false,
    isFinal: true,
    spec: finalSpec,
    completed: hasNodeRunCompletion(finalId, [], false, true, runs),
  })

  // Active index is the first incomplete node, or the final node when all are cleared.
  const firstIncomplete = draftNodes.findIndex((n) => !n.completed)
  const activeNodeIndex =
    firstIncomplete === -1 ? Math.max(0, draftNodes.length - 1) : firstIncomplete

  const nodes: RoadmapNode[] = draftNodes.map((n, index) => {
    const status: RoadmapNodeStatus =
      n.completed && index < activeNodeIndex
        ? "done"
        : index === activeNodeIndex
          ? "active"
          : n.completed
            ? "done"
            : index < activeNodeIndex
              ? "done"
              : "locked"

    const icon = selectRoadmapIcon({
      subjectId: subject.id,
      preset,
      nodeIndex: index,
      mood: n.spec.mood,
      mode: n.spec.mode,
      style: iconStyle,
      rerollSeed,
      usedIds,
      overrideId: iconOverrides[n.id] ?? null,
    })
    usedIds.add(icon.id)

    const primaryCategory =
      !n.isBoss && !n.isFinal && n.spec.mode === "practice" && n.categories.length === 1
        ? n.categories[0]
        : null

    const recommendedConfig: SetupConfig = {
      timeLimitEnabled: n.spec.mood !== "chill",
      hintsEnabled: n.spec.mood === "chill",
      questionCount: n.isFinal
        ? Math.min(40, Math.max(totalQuestions, 5))
        : n.isBoss
          ? Math.min(20, Math.max(totalQuestions, 5))
          : n.spec.mode === "blitz"
            ? Math.min(12, Math.max(totalQuestions, 5))
            : Math.min(15, Math.max(n.questionCount || totalQuestions, 5)),
      selectedCategory: primaryCategory,
    }

    const subtitle = n.isFinal
      ? `${recommendedConfig.questionCount} Qs · Full deck`
      : n.isBoss
        ? `${recommendedConfig.questionCount} Qs · Mixed check`
        : `${n.questionCount} Qs · ${formatLabel(n.spec.mode)}`

    return {
      id: n.id,
      index,
      shortTitle: n.shortTitle,
      title: n.title,
      subtitle,
      categories: n.categories,
      questionCount: n.questionCount,
      recallPct: n.recallPct,
      status,
      mood: n.spec.mood,
      isBoss: n.isBoss,
      isFinal: n.isFinal,
      recommendedMode: n.spec.mode,
      recommendedConfig,
      estLabel: n.spec.estLabel,
      icon,
      avatarCallout: buildAvatarCallout(
        n.title,
        n.spec.mode,
        n.spec.mood,
        n.recallPct,
        n.isBoss,
        n.isFinal
      ),
      actionReason: buildActionReason(
        n.spec.mood,
        n.recallPct,
        preset,
        n.isBoss,
        n.isFinal
      ),
    }
  })

  const completedCount = nodes.filter((n) => n.status === "done").length
  const totalCount = nodes.length

  const recallValues = nodes
    .map((n) => n.recallPct)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v))
  const avgRecall =
    recallValues.length > 0
      ? recallValues.reduce((s, n) => s + n, 0) / recallValues.length
      : 0
  const milestoneRatio = totalCount > 0 ? completedCount / totalCount : 0
  const readinessPct = Math.round(
    Math.min(100, Math.max(0, avgRecall * 0.55 + milestoneRatio * 100 * 0.45))
  )

  return {
    subjectId: subject.id,
    subjectName: subject.name,
    preset,
    iconStyle,
    nodes,
    activeNodeIndex,
    completedCount,
    totalCount,
    readinessPct,
  }
}
