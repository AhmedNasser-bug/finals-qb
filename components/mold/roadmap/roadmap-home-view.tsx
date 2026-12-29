"use client"

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react"
import Link from "next/link"
import { BarChart3, Dices, Flame, Play, Plus, Repeat, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { buildSubjectRoadmap, type RoadmapNode } from "@/lib/roadmap/roadmap-engine"
import type { RoadmapIconId, RoadmapIconStyle } from "@/lib/roadmap/roadmap-icons"
import {
  hasSeenRoadmapIntro,
  loadRoadmapPrefs,
  markRoadmapIntroSeen,
  saveRoadmapPrefs,
} from "@/lib/roadmap/roadmap-storage"
import { computeCategoryRecallabilities } from "@/lib/game/recallability"
import { toSubjectData } from "@/lib/subject-persistence"
import { trackStudyEvent } from "@/lib/study/study-client"
import { useGraphics } from "@/lib/graphics/graphics-context"
import {
  RoadmapWorldSvg,
  type RoadmapIntroPhase,
} from "@/components/mold/roadmap/roadmap-world-svg"
import { RoadmapNodeBubble } from "@/components/mold/roadmap/roadmap-node-bubble"
import { RoadmapIconVaultModal } from "@/components/mold/roadmap/roadmap-icon-vault-modal"
import { RoadmapModesDockModal } from "@/components/mold/roadmap/roadmap-modes-dock-modal"
import type {
  FullSubjectData,
  GameModeId,
  RunRecord,
  SetupConfig,
  StudyGoalPreset,
} from "@/lib/mold-types"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const PRESET_ORDER: StudyGoalPreset[] = ["finals_prep", "concept_journey", "quick_drill"]
const PRESET_LABELS: Record<StudyGoalPreset, string> = {
  finals_prep: "Finals Prep",
  concept_journey: "Concept",
  quick_drill: "Quick Drill",
  full_revision: "Full Revision",
}

const STYLE_ORDER: RoadmapIconStyle[] = ["mix", "mode", "weird"]
const STYLE_LABELS: Record<RoadmapIconStyle, string> = {
  mix: "Mix",
  mode: "Mode",
  weird: "Weird",
}

interface RoadmapHomeViewProps {
  subject: FullSubjectData
  runs: RunRecord[]
  dayStreak: number
  onLaunchSession: (mode: GameModeId, config: SetupConfig, roadmapNodeId?: string) => void
  onChangeSubject: () => void
  onOpenQuickForge: () => void
  onShowStats: () => void
  onSwitchCohortA: () => void
}

export function RoadmapHomeView({
  subject,
  runs,
  dayStreak,
  onLaunchSession,
  onChangeSubject,
  onOpenQuickForge,
  onShowStats,
  onSwitchCohortA,
}: RoadmapHomeViewProps) {
  const { prefersReducedMotion } = useGraphics()
  const [preset, setPreset] = useState<StudyGoalPreset>(
    subject.config.studyGoal ?? "finals_prep"
  )
  const [iconStyle, setIconStyle] = useState<RoadmapIconStyle>("mix")
  const [rerollSeed, setRerollSeed] = useState(0)
  const [iconOverrides, setIconOverrides] = useState<Record<string, RoadmapIconId>>({})
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [vaultNodeId, setVaultNodeId] = useState<string | null>(null)
  const [showModesDock, setShowModesDock] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [introPhase, setIntroPhase] = useState<RoadmapIntroPhase>("ready")
  const introTimersRef = useRef<number[]>([])
  const toastTimerRef = useRef<number | null>(null)

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((id) => window.clearTimeout(id))
    introTimersRef.current = []
  }, [])

  const showNotice = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  const startIntro = useCallback(
    (forceReplay = false) => {
      clearIntroTimers()
      if (prefersReducedMotion || (!forceReplay && hasSeenRoadmapIntro(subject.id))) {
        setIntroPhase("ready")
        return
      }
      setSelectedNodeId(null)
      setIntroPhase("trail")
      const t1 = window.setTimeout(() => setIntroPhase("focus"), 820)
      const t2 = window.setTimeout(() => setIntroPhase("callout"), 1500)
      const t3 = window.setTimeout(() => {
        setIntroPhase("ready")
        markRoadmapIntroSeen(subject.id)
        trackStudyEvent({
          subjectId: subject.id,
          cohort: "B",
          eventType: "intro_completed",
          studyGoal: preset,
        })
      }, 2250)
      introTimersRef.current = [t1, t2, t3]
    },
    [clearIntroTimers, prefersReducedMotion, preset, subject.id]
  )

  const skipIntro = useCallback(() => {
    if (introPhase === "ready") return
    clearIntroTimers()
    setIntroPhase("ready")
    markRoadmapIntroSeen(subject.id)
    trackStudyEvent({
      subjectId: subject.id,
      cohort: "B",
      eventType: "intro_skipped",
      studyGoal: preset,
    })
  }, [clearIntroTimers, introPhase, preset, subject.id])

  // Load persisted prefs & kick off one-time HUDless intro on subject mount/change
  useEffect(() => {
    const prefs = loadRoadmapPrefs(subject.id)
    setPreset(prefs.studyGoal ?? subject.config.studyGoal ?? "finals_prep")
    setIconStyle(prefs.iconStyle)
    setRerollSeed(prefs.rerollSeed)
    setIconOverrides(prefs.iconOverrides)
    setSelectedNodeId(null)
    startIntro(false)
    return () => {
      clearIntroTimers()
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject.id])

  // Persist prefs whenever user changes goal preset, icon style, reroll, or manual override
  const persistPrefs = useCallback(
    (patch: Partial<{ studyGoal: StudyGoalPreset; iconStyle: RoadmapIconStyle; rerollSeed: number; iconOverrides: Record<string, RoadmapIconId> }>) => {
      const next = {
        studyGoal: patch.studyGoal ?? preset,
        iconStyle: patch.iconStyle ?? iconStyle,
        rerollSeed: patch.rerollSeed ?? rerollSeed,
        iconOverrides: patch.iconOverrides ?? iconOverrides,
      }
      saveRoadmapPrefs(subject.id, next)
    },
    [iconOverrides, iconStyle, preset, rerollSeed, subject.id]
  )

  // Instant skip intro via Space or Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (introPhase !== "ready" && (e.key === " " || e.key === "Escape")) {
        e.preventDefault()
        skipIntro()
      } else if (e.key === "Escape" && selectedNodeId) {
        setSelectedNodeId(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [introPhase, selectedNodeId, skipIntro])

  const recallabilityMap = useMemo(() => {
    const sd = toSubjectData(subject)
    return computeCategoryRecallabilities(subject.questions, subject.id, sd.categories)
  }, [subject])

  const roadmap = useMemo(
    () =>
      buildSubjectRoadmap(subject, runs, recallabilityMap, {
        preset,
        iconStyle,
        rerollSeed,
        iconOverrides,
      }),
    [subject, runs, recallabilityMap, preset, iconStyle, rerollSeed, iconOverrides]
  )

  const activeNode = roadmap.nodes[roadmap.activeNodeIndex] ?? roadmap.nodes[0]
  const selectedNode: RoadmapNode | null = selectedNodeId
    ? roadmap.nodes.find((n) => n.id === selectedNodeId) ?? null
    : null
  const vaultNode: RoadmapNode | null = vaultNodeId
    ? roadmap.nodes.find((n) => n.id === vaultNodeId) ?? activeNode ?? null
    : null

  const hudVisible = introPhase === "ready"
  const showDirectiveBubble = introPhase === "callout" || selectedNode !== null
  const directiveNode = selectedNode ?? activeNode

  const handleCyclePreset = () => {
    const next = PRESET_ORDER[(PRESET_ORDER.indexOf(preset) + 1) % PRESET_ORDER.length] ?? "finals_prep"
    setPreset(next)
    setIconOverrides({})
    persistPrefs({ studyGoal: next, iconOverrides: {} })
    showNotice(`Goal: ${PRESET_LABELS[next]} — roadmap moods updated`)
  }

  const handleCycleStyle = () => {
    const next = STYLE_ORDER[(STYLE_ORDER.indexOf(iconStyle) + 1) % STYLE_ORDER.length]
    setIconStyle(next)
    setIconOverrides({})
    persistPrefs({ iconStyle: next, iconOverrides: {} })
    showNotice(
      next === "mode"
        ? "Icons: Official game-mode SVGs"
        : next === "weird"
          ? "Icons: Weird sketchbook doodles"
          : "Icons: Smart mix (modes + doodles)"
    )
  }

  const handleReroll = () => {
    const nextSeed = rerollSeed + 1
    setRerollSeed(nextSeed)
    setIconOverrides({})
    persistPrefs({ rerollSeed: nextSeed, iconOverrides: {} })
    showNotice(`Shuffled mood-matched icons (#${nextSeed})`)
  }

  const handleEquipIcon = (iconId: RoadmapIconId) => {
    if (!vaultNode) return
    const next = { ...iconOverrides, [vaultNode.id]: iconId }
    setIconOverrides(next)
    persistPrefs({ iconOverrides: next })
    setVaultNodeId(null)
    showNotice(`Updated icon for ${vaultNode.shortTitle}`)
  }

  return (
    <div
      className="relative w-full min-h-[78vh] flex flex-col justify-between gap-4 py-2"
      onClick={() => {
        if (introPhase !== "ready") skipIntro()
        else setSelectedNodeId(null)
      }}
    >
      {/* Floating Top Pills (fade in smoothly after HUDless intro) */}
      <div
        className={cn(
          "relative z-20 flex flex-wrap items-center justify-between gap-2 transition-all duration-300",
          hudVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onChangeSubject}
            className={cn(
              "ink-btn bg-card/95 backdrop-blur-sm text-foreground px-3 py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer max-w-[230px]",
              FOCUS_CLASS
            )}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary border border-frame shrink-0" aria-hidden="true" />
            <span className="truncate">{subject.name}</span>
            <span className="text-muted-foreground" aria-hidden="true">▾</span>
          </button>

          <button
            type="button"
            onClick={handleCyclePreset}
            className={cn(
              "ink-btn bg-card/95 backdrop-blur-sm text-foreground px-3 py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
              FOCUS_CLASS
            )}
            title="Switch roadmap study goal preset"
          >
            <Sparkles className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
            <span>{PRESET_LABELS[preset]}</span>
            <span className="text-muted-foreground" aria-hidden="true">▾</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="ink-frame-sm bg-card/95 backdrop-blur-sm px-3 py-1.5 rounded-sm font-mono text-xs font-bold flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-foreground">
              <Flame className="w-3.5 h-3.5 text-status-danger" aria-hidden="true" />
              {dayStreak}D
            </span>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <span className="text-status-success">{roadmap.readinessPct}%</span>
          </div>

          <button
            type="button"
            onClick={onSwitchCohortA}
            className={cn(
              "ink-btn bg-surface-deep text-foreground hover:bg-secondary px-2.5 py-1.5 rounded-sm font-mono text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer",
              FOCUS_CLASS
            )}
            title="Compare against Control A (Classic 7-Mode Grid)"
          >
            <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Classic (A)</span>
          </button>
        </div>
      </div>

      {/* Skip Hint during HUDless Intro */}
      {!hudVisible && (
        <div className="fixed bottom-6 right-6 z-40 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              skipIntro()
            }}
            className={cn(
              "ink-btn bg-card/95 text-foreground px-3 py-1.5 rounded-sm font-mono text-xs font-bold cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Skip intro [Esc]
          </button>
        </div>
      )}

      {/* Breathable Open Parchment Quest World */}
      <div className="relative flex-1 flex flex-col items-center justify-center min-w-0 py-2">
        <div className="w-full max-w-4xl overflow-x-auto pb-2">
          <RoadmapWorldSvg
            nodes={roadmap.nodes}
            activeNodeIndex={roadmap.activeNodeIndex}
            selectedNodeId={selectedNodeId}
            introPhase={introPhase}
            onNodeSelect={(node) => {
              if (introPhase !== "ready") skipIntro()
              setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
            }}
            onLockedTap={(node) => {
              showNotice(`Finish the gold door first to unlock ${node.shortTitle}`)
            }}
          />
        </div>

        {/* Floating Avatar Directive Bubble (during intro callout or when a node is selected) */}
        {showDirectiveBubble && directiveNode && (
          <div className="mt-3 lg:mt-0 lg:absolute lg:bottom-2 lg:right-2 w-full lg:w-auto flex justify-center lg:justify-end z-30 pointer-events-none">
            <div className="pointer-events-auto w-full max-w-sm">
              <RoadmapNodeBubble
                node={directiveNode}
                isIntroCallout={introPhase === "callout"}
                onStart={(mode, cfg, nodeId) => {
                  skipIntro()
                  onLaunchSession(mode, cfg, nodeId)
                }}
                onOpenVault={(nodeId) => {
                  setSelectedNodeId(null)
                  setVaultNodeId(nodeId)
                }}
                onClose={() => {
                  if (introPhase !== "ready") skipIntro()
                  setSelectedNodeId(null)
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Floating Bottom Utility Pill */}
      <div
        className={cn(
          "relative z-20 flex flex-wrap items-center justify-center gap-2 transition-all duration-300",
          hudVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ink-frame-sm bg-card/95 backdrop-blur-sm px-2 py-1.5 rounded-sm flex flex-wrap items-center justify-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setVaultNodeId(activeNode?.id ?? null)}
            className={cn(
              "ink-btn-gold px-2.5 py-1 rounded-sm cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Icons (16)
          </button>
          <button
            type="button"
            onClick={handleCycleStyle}
            className={cn("px-2.5 py-1 rounded-sm hover:bg-surface-deep cursor-pointer", FOCUS_CLASS)}
            title="Cycle Mix / Mode SVGs / Weird Doodles"
          >
            {STYLE_LABELS[iconStyle]}
          </button>
          <button
            type="button"
            onClick={handleReroll}
            aria-label="Shuffle mood-matched icons"
            className={cn("p-1.5 rounded-sm hover:bg-surface-deep cursor-pointer", FOCUS_CLASS)}
          >
            <Dices className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenQuickForge}
            className={cn("px-2.5 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center gap-1 cursor-pointer", FOCUS_CLASS)}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Subject
          </button>
          <button
            type="button"
            onClick={() => setShowModesDock(true)}
            className={cn("px-2.5 py-1 rounded-sm hover:bg-surface-deep cursor-pointer", FOCUS_CLASS)}
          >
            Modes
          </button>
          <button
            type="button"
            onClick={onShowStats}
            aria-label="Stats"
            title="Stats"
            className={cn("px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center gap-1 cursor-pointer", FOCUS_CLASS)}
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Stats</span>
          </button>
          <Link
            href="/analytics"
            className={cn("px-2 py-1 rounded-sm hover:bg-surface-deep text-muted-foreground hover:text-foreground", FOCUS_CLASS)}
          >
            Study Lab
          </Link>
          <button
            type="button"
            onClick={() => startIntro(true)}
            aria-label="Replay roadmap intro animation"
            title="Replay intro"
            className={cn("p-1.5 rounded-sm hover:bg-surface-deep cursor-pointer", FOCUS_CLASS)}
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Transient Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 ink-stamp bg-foreground text-background border-2 border-primary px-4 py-2 text-xs shadow-ink-sm max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}

      {/* Floating Modals */}
      {vaultNode && vaultNodeId !== null && (
        <RoadmapIconVaultModal
          targetNodeTitle={vaultNode.title}
          currentIconId={vaultNode.icon.id}
          onPick={handleEquipIcon}
          onClose={() => setVaultNodeId(null)}
        />
      )}

      {showModesDock && (
        <RoadmapModesDockModal
          onSelectMode={(mode) => {
            setShowModesDock(false)
            onLaunchSession(mode, {
              timeLimitEnabled: mode === "speedrun" || mode === "blitz" || mode === "survival",
              hintsEnabled: mode === "practice",
              questionCount: mode === "blitz" ? 12 : 20,
              selectedCategory: null,
            })
          }}
          onClose={() => setShowModesDock(false)}
        />
      )}
    </div>
  )
}
