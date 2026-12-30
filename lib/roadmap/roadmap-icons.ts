import type { GameModeId } from "../types/mold-types.ts"

export type RoadmapNodeMood = "chill" | "timed" | "aggressive" | "final"
export type RoadmapIconStyle = "mix" | "mode" | "weird"
export type RoadmapIconSource = "mode" | "doodle"

export type RoadmapIconId =
  | "scantron-pencil"
  | "local-decks"
  | "revision-binder"
  | "cram-mug"
  | "paper-plane"
  | "rubber-duck"
  | "chill-snail"
  | "stopwatch"
  | "blitz-spark"
  | "panic-alarm"
  | "rocket-pencil"
  | "hardcore-flame"
  | "survival-shield"
  | "ticking-bomb"
  | "boss-skull"
  | "trophy-medal"

export interface RoadmapIconMeta {
  id: RoadmapIconId
  name: string
  mood: RoadmapNodeMood
  source: RoadmapIconSource
  modeId?: GameModeId | "final"
  quip: string
}

export const ROADMAP_ICON_STORE: ReadonlyArray<RoadmapIconMeta> = [
  // ── Chill / Practice / Flashcards / Revision (7) ──────────────────────────
  {
    id: "scantron-pencil",
    name: "Scantron Pencil",
    mood: "chill",
    source: "mode",
    modeId: "practice",
    quip: "Bubble & chill",
  },
  {
    id: "local-decks",
    name: "Local Decks",
    mood: "chill",
    source: "mode",
    modeId: "flashcards",
    quip: "Flip those cards",
  },
  {
    id: "revision-binder",
    name: "Revision Binder",
    mood: "chill",
    source: "mode",
    modeId: "full-revision",
    quip: "Open-book cruise",
  },
  {
    id: "cram-mug",
    name: "Cram Coffee",
    mood: "chill",
    source: "doodle",
    quip: "Sip & absorb",
  },
  {
    id: "paper-plane",
    name: "Paper Plane",
    mood: "chill",
    source: "doodle",
    quip: "No-stress glide",
  },
  {
    id: "rubber-duck",
    name: "Study Duck",
    mood: "chill",
    source: "doodle",
    quip: "Explain to duck",
  },
  {
    id: "chill-snail",
    name: "Zero-Timer Snail",
    mood: "chill",
    source: "doodle",
    quip: "Zero timer vibes",
  },

  // ── Timed / Speedrun / Blitz (4) ──────────────────────────────────────────
  {
    id: "stopwatch",
    name: "Stopwatch",
    mood: "timed",
    source: "mode",
    modeId: "speedrun",
    quip: "Clock is ticking",
  },
  {
    id: "blitz-spark",
    name: "Blitz Spark",
    mood: "timed",
    source: "mode",
    modeId: "blitz",
    quip: "2-min lightning",
  },
  {
    id: "panic-alarm",
    name: "Panic Alarm",
    mood: "timed",
    source: "doodle",
    quip: "RING RING!!",
  },
  {
    id: "rocket-pencil",
    name: "Rocket Pencil",
    mood: "timed",
    source: "doodle",
    quip: "Turbo drill",
  },

  // ── Aggressive / Survival / Hardcore / Boss (4) ───────────────────────────
  {
    id: "hardcore-flame",
    name: "Hardcore Flame",
    mood: "aggressive",
    source: "mode",
    modeId: "hardcore",
    quip: "Hard Qs only",
  },
  {
    id: "survival-shield",
    name: "Survival Shield",
    mood: "aggressive",
    source: "mode",
    modeId: "survival",
    quip: "3 lives left",
  },
  {
    id: "ticking-bomb",
    name: "Ticking Bomb",
    mood: "aggressive",
    source: "doodle",
    quip: "Don't miss!",
  },
  {
    id: "boss-skull",
    name: "Boss Skull",
    mood: "aggressive",
    source: "doodle",
    quip: "BOSS EXAM",
  },

  // ── Final / Crown (1) ─────────────────────────────────────────────────────
  {
    id: "trophy-medal",
    name: "Archival Trophy",
    mood: "final",
    source: "mode",
    modeId: "final",
    quip: "Final exam crown",
  },
]

export const ROADMAP_ICON_BY_ID: Record<RoadmapIconId, RoadmapIconMeta> =
  ROADMAP_ICON_STORE.reduce(
    (acc, item) => {
      acc[item.id] = item
      return acc
    },
    {} as Record<RoadmapIconId, RoadmapIconMeta>
  )

export const MOOD_BADGE_META: Record<
  RoadmapNodeMood,
  {
    label: string
    calloutTag: string
    badgeClass: string
    textClass: string
  }
> = {
  chill: {
    label: "CHILL",
    calloutTag: "CHILL!",
    badgeClass: "bg-status-success text-status-success-foreground border-frame",
    textClass: "text-status-success",
  },
  timed: {
    label: "TIMED",
    calloutTag: "HUSTLE!",
    badgeClass: "bg-primary text-primary-foreground border-frame",
    textClass: "text-status-warning",
  },
  aggressive: {
    label: "HARD",
    calloutTag: "BOSS!",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    textClass: "text-status-danger",
  },
  final: {
    label: "FINAL",
    calloutTag: "FINALE!",
    badgeClass: "bg-foreground text-background border-frame",
    textClass: "text-foreground",
  },
}

/**
 * Deterministic 32-bit FNV-1a hash used to keep roadmap icons stable across renders
 * while staying varied across subjects, presets, and explicit re-rolls.
 */
export function hashIconSeed(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function getIconsForMood(
  mood: RoadmapNodeMood,
  style: RoadmapIconStyle = "mix"
): RoadmapIconMeta[] {
  const pool = ROADMAP_ICON_STORE.filter((ic) => ic.mood === mood)
  if (style === "weird") {
    const doodles = pool.filter((ic) => ic.source === "doodle")
    return doodles.length > 0 ? doodles : pool
  }
  if (style === "mode") {
    const official = pool.filter((ic) => ic.source === "mode")
    return official.length > 0 ? official : pool
  }
  return pool
}

export function getOfficialModeIcon(mode: GameModeId): RoadmapIconMeta {
  const found = ROADMAP_ICON_STORE.find(
    (ic) => ic.source === "mode" && ic.modeId === mode
  )
  return found ?? ROADMAP_ICON_BY_ID["scantron-pencil"]
}

export interface SelectRoadmapIconArgs {
  subjectId: string
  preset: string
  nodeIndex: number
  mood: RoadmapNodeMood
  mode: GameModeId
  style?: RoadmapIconStyle
  rerollSeed?: number
  usedIds?: Set<RoadmapIconId>
  overrideId?: RoadmapIconId | null
}

/**
 * Deterministically picks a mood-matched icon from the 16-icon store while avoiding
 * duplicates inside the same course roadmap whenever the pool allows.
 */
export function selectRoadmapIcon(args: SelectRoadmapIconArgs): RoadmapIconMeta {
  const {
    subjectId,
    preset,
    nodeIndex,
    mood,
    mode,
    style = "mix",
    rerollSeed = 0,
    usedIds,
    overrideId,
  } = args

  if (overrideId && ROADMAP_ICON_BY_ID[overrideId]) {
    return ROADMAP_ICON_BY_ID[overrideId]
  }

  if (mood === "final") {
    return ROADMAP_ICON_BY_ID["trophy-medal"]
  }

  if (style === "mode") {
    return getOfficialModeIcon(mode)
  }

  const pool = getIconsForMood(mood, style)
  if (pool.length === 0) {
    return getOfficialModeIcon(mode)
  }

  const seed = hashIconSeed(
    `${subjectId}|${preset}|${nodeIndex}|${rerollSeed}|${style}|${mood}`
  )
  let chosen = pool[seed % pool.length]

  if (usedIds && usedIds.size > 0) {
    for (let offset = 0; offset < pool.length; offset++) {
      const candidate = pool[(seed + offset) % pool.length]
      if (!usedIds.has(candidate.id)) {
        chosen = candidate
        break
      }
    }
  }

  return chosen
}
