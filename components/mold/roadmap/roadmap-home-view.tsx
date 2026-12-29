"use client"

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  BarChart3,
  Crosshair,
  Dices,
  Flame,
  HelpCircle,
  Palette,
  Plus,
  RefreshCw,
  Repeat,
  Sparkles,
  X,
} from "lucide-react"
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
import { loadSubjects, toSubjectData } from "@/lib/subject-persistence"
import { PRELOADED_COURSES } from "@/components/landing/landing-data"
import { trackStudyEvent } from "@/lib/study/study-client"
import {
  RoadmapWorldSvg,
  type RoadmapTourPhase,
} from "@/components/mold/roadmap/roadmap-world-svg"
import { RoadmapNodeBubble } from "@/components/mold/roadmap/roadmap-node-bubble"
import { RoadmapIconVaultModal } from "@/components/mold/roadmap/roadmap-icon-vault-modal"
import { RoadmapModesDockModal } from "@/components/mold/roadmap/roadmap-modes-dock-modal"
import { InkFancyRunnerIllustration } from "@/components/mold/roadmap/roadmap-doodles"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"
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
  onOpenTheme?: () => void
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
  onOpenTheme,
}: RoadmapHomeViewProps) {
  const router = useRouter()
  const initialPrefs = useMemo(
    () => (typeof window !== "undefined" ? loadRoadmapPrefs(subject.id) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )
  const [preset, setPreset] = useState<StudyGoalPreset>(
    () => initialPrefs?.studyGoal ?? subject.config.studyGoal ?? "finals_prep"
  )
  const [iconStyle, setIconStyle] = useState<RoadmapIconStyle>(
    () => initialPrefs?.iconStyle ?? "mix"
  )
  const [rerollSeed, setRerollSeed] = useState(() => initialPrefs?.rerollSeed ?? 0)
  const [iconOverrides, setIconOverrides] = useState<Record<string, RoadmapIconId>>(
    () => initialPrefs?.iconOverrides ?? {}
  )
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [vaultNodeId, setVaultNodeId] = useState<string | null>(null)
  const [showModesDock, setShowModesDock] = useState(false)
  const [showSubjectPopover, setShowSubjectPopover] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [tourPhase, setTourPhase] = useState<RoadmapTourPhase>(() =>
    typeof window !== "undefined" && !hasSeenRoadmapIntro(subject.id) ? "overview" : "done"
  )
  const toastTimerRef = useRef<number | null>(null)
  const prevSubjectIdRef = useRef(subject.id)

  const showNotice = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const scrollToActiveDoor = useCallback(() => {
    if (typeof document === "undefined") return
    const el = document.querySelector('[data-roadmap-active="true"]')
    if (el && "scrollIntoView" in el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }, [])

  const finishTour = useCallback(
    (skipped: boolean) => {
      setTourPhase("done")
      markRoadmapIntroSeen(subject.id)
      trackStudyEvent({
        subjectId: subject.id,
        cohort: "B",
        eventType: skipped ? "intro_skipped" : "intro_completed",
        studyGoal: preset,
      })
    },
    [preset, subject.id]
  )

  const startTour = useCallback((forceReplay = false) => {
    if (!forceReplay && hasSeenRoadmapIntro(subject.id)) {
      setTourPhase("done")
      return
    }
    setSelectedNodeId(null)
    setShowSubjectPopover(false)
    setTourPhase("overview")
  }, [subject.id])

  // Reload persisted prefs & tour only when switching subjects (initial mount is already synchronous)
  useEffect(() => {
    if (prevSubjectIdRef.current !== subject.id) {
      prevSubjectIdRef.current = subject.id
      const prefs = loadRoadmapPrefs(subject.id)
      setPreset(prefs.studyGoal ?? subject.config.studyGoal ?? "finals_prep")
      setIconStyle(prefs.iconStyle)
      setRerollSeed(prefs.rerollSeed)
      setIconOverrides(prefs.iconOverrides)
      setSelectedNodeId(null)
      setShowSubjectPopover(false)
      startTour(false)
    }
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject.id])

  // Auto-scroll gently to the active gold door on tour Step 2 ("locate")
  useEffect(() => {
    if (tourPhase === "locate") {
      const id = window.setTimeout(() => scrollToActiveDoor(), 120)
      return () => window.clearTimeout(id)
    }
  }, [tourPhase, scrollToActiveDoor])

  const persistPrefs = useCallback(
    (
      patch: Partial<{
        studyGoal: StudyGoalPreset
        iconStyle: RoadmapIconStyle
        rerollSeed: number
        iconOverrides: Record<string, RoadmapIconId>
      }>
    ) => {
      saveRoadmapPrefs(subject.id, {
        studyGoal: patch.studyGoal ?? preset,
        iconStyle: patch.iconStyle ?? iconStyle,
        rerollSeed: patch.rerollSeed ?? rerollSeed,
        iconOverrides: patch.iconOverrides ?? iconOverrides,
      })
    },
    [iconOverrides, iconStyle, preset, rerollSeed, subject.id]
  )

  // Keyboard shortcuts for tour & popovers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (tourPhase !== "done") {
          e.preventDefault()
          finishTour(true)
        } else if (showSubjectPopover) {
          setShowSubjectPopover(false)
        } else if (selectedNodeId) {
          setSelectedNodeId(null)
        }
      } else if (tourPhase !== "done" && e.key === "Enter") {
        const target = e.target as HTMLElement | null
        if (target && target.tagName === "BUTTON") return
        e.preventDefault()
        if (tourPhase === "overview") setTourPhase("locate")
        else if (tourPhase === "locate") setTourPhase("ready")
        else finishTour(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [finishTour, selectedNodeId, showSubjectPopover, tourPhase])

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

  const quickSwitchCourses = useMemo(() => {
    const seen = new Set<string>()
    const items: Array<{ id: string; name: string; count: number }> = []
    if (typeof window !== "undefined") {
      try {
        for (const s of loadSubjects()) {
          if (!seen.has(s.id)) {
            seen.add(s.id)
            items.push({ id: s.id, name: s.name, count: s.questions.length })
          }
        }
      } catch {
        // ignore storage errors
      }
    }
    for (const c of PRELOADED_COURSES) {
      if (!seen.has(c.id)) {
        seen.add(c.id)
        items.push({ id: c.id, name: c.name, count: c.questions })
      }
    }
    return items.slice(0, 7)
  }, [showSubjectPopover])

  const activeNode = roadmap.nodes[roadmap.activeNodeIndex] ?? roadmap.nodes[0]
  const selectedNode: RoadmapNode | null = selectedNodeId
    ? roadmap.nodes.find((n) => n.id === selectedNodeId) ?? null
    : null
  const vaultNode: RoadmapNode | null = vaultNodeId
    ? roadmap.nodes.find((n) => n.id === vaultNodeId) ?? activeNode ?? null
    : null

  const hudVisible = tourPhase === "ready" || tourPhase === "done"

  const handleCyclePreset = () => {
    const next =
      PRESET_ORDER[(PRESET_ORDER.indexOf(preset) + 1) % PRESET_ORDER.length] ?? "finals_prep"
    setPreset(next)
    setIconOverrides({})
    persistPrefs({ studyGoal: next, iconOverrides: {} })
    showNotice(`Goal: ${PRESET_LABELS[next]} — unit moods updated`)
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

  const handleQuickSwitch = (courseId: string) => {
    setShowSubjectPopover(false)
    if (courseId === subject.id) return
    router.push(`/?subject=${encodeURIComponent(courseId)}&ab=B`)
  }

  return (
    <div
      className="relative w-full flex flex-col min-h-[calc(100vh-1.5rem)] pb-28 sm:pb-24"
      onClick={() => {
        setSelectedNodeId(null)
        setShowSubjectPopover(false)
      }}
    >
      {/* Floating Sticky Top Pills (2 clean rows on mobile <sm:, 1 row on sm:+, 44px mobile touch targets) */}
      <div
        className={cn(
          "sticky top-2 z-40 relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 transition-all duration-300 mb-4 sm:mb-6",
          hudVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0">
          {/* Mobile Row 1 / Desktop Left Group: All Subjects + Subject Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={onChangeSubject}
              aria-label="Back to All Subjects"
              className={cn(
                "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0",
                FOCUS_CLASS
              )}
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>All Subjects</span>
            </button>

            <button
              type="button"
              aria-expanded={showSubjectPopover}
              aria-haspopup="menu"
              onClick={() => setShowSubjectPopover((prev) => !prev)}
              className={cn(
                "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] flex-1 min-w-0 sm:flex-none sm:max-w-[220px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
                FOCUS_CLASS
              )}
              title="Deck summary & quick switch"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-primary border border-frame shrink-0" aria-hidden="true" />
              <span className="truncate">{subject.name}</span>
              <span className="text-muted-foreground shrink-0 ml-auto sm:ml-0" aria-hidden="true">▾</span>
            </button>
          </div>

          {/* Mobile Row 2 / Desktop Middle+Right Group */}
          <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCyclePreset}
              className={cn(
                "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap",
                FOCUS_CLASS
              )}
              title="Click to cycle study goal preset"
            >
              <Sparkles className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
              <span>{PRESET_LABELS[preset]}</span>
              <RefreshCw className="w-3 h-3 text-muted-foreground shrink-0" aria-hidden="true" />
            </button>

            <div className="flex sm:hidden items-center gap-1.5">
              <div className="ink-frame-sm bg-card/95 backdrop-blur-sm min-h-[44px] px-2.5 py-1 rounded-sm font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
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
                aria-label="Switch to Classic 7-Mode Grid (Control A)"
                className={cn(
                  "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] min-w-[44px] px-2.5 py-1 rounded-sm font-mono text-[11px] font-bold inline-flex items-center justify-center cursor-pointer",
                  FOCUS_CLASS
                )}
                title="Compare against Classic 7-Mode Grid (Control A)"
              >
                <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Right Group */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <div className="ink-frame-sm bg-card/95 backdrop-blur-sm min-h-[32px] px-3 py-1.5 rounded-sm font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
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
            aria-label="Switch to Classic 7-Mode Grid (Control A)"
            className={cn(
              "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[32px] min-w-[32px] px-2.5 py-1.5 rounded-sm font-mono text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap",
              FOCUS_CLASS
            )}
            title="Compare against Classic 7-Mode Grid (Control A)"
          >
            <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Classic (A)</span>
          </button>
        </div>

        {/* In-Place Deck Info & Quick-Switcher Popover (never ambushes away!) */}
        {showSubjectPopover && (
          <div
            role="menu"
            aria-label="Course overview and quick switcher"
            className="absolute top-full left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] ink-frame bg-card rounded-sm p-3.5 z-[60] space-y-3 animate-ink-snap"
          >
            <div className="flex items-start justify-between gap-2 border-b border-frame/30 pb-2">
              <div className="min-w-0">
                <p className="font-serif font-bold text-sm text-foreground leading-tight break-words">
                  {subject.name}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                  {roadmap.completedCount}/{roadmap.totalCount} steps · {roadmap.completedMilestones}/{roadmap.totalMilestones} milestones
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubjectPopover(false)}
                aria-label="Close deck menu"
                className={cn(
                  "min-w-[44px] min-h-[44px] sm:min-w-[28px] sm:min-h-[28px] inline-flex items-center justify-center p-1 text-muted-foreground hover:text-foreground cursor-pointer",
                  FOCUS_CLASS
                )}
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1 max-h-52 overflow-y-auto">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground px-1">
                Quick Switch Deck
              </p>
              {quickSwitchCourses.map((c) => {
                const active = c.id === subject.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleQuickSwitch(c.id)}
                    className={cn(
                      "w-full text-left min-h-[44px] sm:min-h-0 px-2 py-1.5 rounded-sm font-mono text-xs flex items-center justify-between gap-2 cursor-pointer",
                      active
                        ? "bg-primary text-primary-foreground font-bold"
                        : "hover:bg-surface-deep text-foreground",
                      FOCUS_CLASS
                    )}
                  >
                    <span className="truncate">{c.name}</span>
                    <span className="text-[10px] opacity-80 shrink-0">{c.count} Qs</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSubjectPopover(false)
                onChangeSubject()
              }}
              className={cn(
                "ink-btn-gold w-full min-h-[44px] sm:min-h-[36px] py-2 px-3 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.1em] cursor-pointer",
                FOCUS_CLASS
              )}
            >
              Open Full Subject Library →
            </button>
          </div>
        )}
      </div>

      {/* Spacious Vertical Multi-Zone Roadmap */}
      <div className="flex-1 px-1 sm:px-2 pt-2 sm:pt-3">
        <RoadmapWorldSvg
          zones={roadmap.zones}
          selectedNodeId={selectedNodeId}
          tourPhase={tourPhase}
          onNodeSelect={(node) => {
            if (tourPhase !== "done") finishTour(true)
            setShowSubjectPopover(false)
            setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
          }}
          onLockedTap={(node) => {
            showNotice(`Complete the active gold door to unlock ${node.shortTitle}`)
          }}
        />
      </div>

      {/* Fixed Bottom-Right Floating Directive Bubble (stays in viewport while scrolling!) */}
      {selectedNode && tourPhase === "done" && (
        <div className="fixed bottom-24 sm:bottom-20 left-3 right-3 sm:left-auto sm:right-5 z-40 flex justify-center sm:justify-end pointer-events-none">
          <div className="pointer-events-auto w-full max-w-sm">
            <RoadmapNodeBubble
              node={selectedNode}
              onStart={(mode, cfg, nodeId) => {
                onLaunchSession(mode, cfg, nodeId)
              }}
              onOpenVault={(nodeId) => {
                setSelectedNodeId(null)
                setVaultNodeId(nodeId)
              }}
              onClose={() => setSelectedNodeId(null)}
            />
          </div>
        </div>
      )}

      {/* User-Paced 3-Step Interactive Avatar Tour Card (NEVER auto-flashes!) */}
      {tourPhase !== "done" && activeNode && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Roadmap quick guide"
          className="fixed bottom-5 left-3 right-3 z-50 flex justify-center pointer-events-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="pointer-events-auto ink-frame bg-card rounded-sm p-4 sm:p-5 w-full max-w-lg space-y-3 animate-ink-snap">
            <div className="flex items-start gap-3">
              <div className="w-12 h-16 shrink-0 flex items-center justify-center bg-surface-deep border-2 border-frame rounded-sm p-1">
                <InkFancyRunnerIllustration className="w-full h-full" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
                    {tourPhase === "overview"
                      ? "GUIDE · STEP 1 OF 3"
                      : tourPhase === "locate"
                        ? "GUIDE · STEP 2 OF 3"
                        : "GUIDE · STEP 3 OF 3"}
                  </span>
                  <button
                    type="button"
                    onClick={() => finishTour(true)}
                    className={cn(
                      "font-mono text-xs text-muted-foreground hover:text-foreground underline cursor-pointer",
                      FOCUS_CLASS
                    )}
                  >
                    Skip [Esc]
                  </button>
                </div>

                {tourPhase === "overview" && (
                  <>
                    <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                      Bite-sized doors, full chapter mastery.
                    </h3>
                    <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                      Every archway is a quick 5–6 question sub-topic. Clear all doors in a unit
                      to unlock its <strong>Category Milestone</strong> boss door.
                    </p>
                  </>
                )}

                {tourPhase === "locate" && (
                  <>
                    <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                      Read the twitchy icons at a glance.
                    </h3>
                    <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                      Each boiling icon tells you the intensity before you click:
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-deep border border-frame rounded-sm">
                        <RoadmapIcon id="cram-mug" className="w-5 h-5" />
                        Chill
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-deep border border-frame rounded-sm">
                        <RoadmapIcon id="panic-alarm" className="w-5 h-5" />
                        Timed
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-deep border border-frame rounded-sm">
                        <RoadmapIcon id="ticking-bomb" className="w-5 h-5" />
                        Milestone
                      </span>
                    </div>
                  </>
                )}

                {tourPhase === "ready" && (
                  <>
                    <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                      Start here: {activeNode.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                      Just <strong>{activeNode.questionCount} questions</strong> in{" "}
                      <strong>{activeNode.estLabel}</strong>. Need another deck later? Use the
                      explicit <strong>← All Subjects</strong> button up top.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-frame/20">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {(["overview", "locate", "ready"] as const).map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "h-2 rounded-sm border border-frame transition-all",
                      tourPhase === step ? "w-6 bg-primary" : "w-2 bg-surface-deep"
                    )}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {tourPhase === "overview" && (
                  <button
                    type="button"
                    onClick={() => setTourPhase("locate")}
                    className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
                  >
                    Next: Find My Spot →
                  </button>
                )}

                {tourPhase === "locate" && (
                  <button
                    type="button"
                    onClick={() => setTourPhase("ready")}
                    className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
                  >
                    Next: See First Level →
                  </button>
                )}

                {tourPhase === "ready" && (
                  <>
                    <button
                      type="button"
                      onClick={() => finishTour(false)}
                      className={cn("ink-btn bg-surface-deep text-foreground px-3 py-2 rounded-sm font-mono text-xs font-bold cursor-pointer", FOCUS_CLASS)}
                    >
                      Explore Map
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        finishTour(false)
                        onLaunchSession(
                          activeNode.recommendedMode,
                          activeNode.recommendedConfig,
                          activeNode.id
                        )
                      }}
                      className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
                    >
                      Start Level 1 →
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Floating Bottom Utility Dock (visible once tour is ready/done) */}
      <div
        className={cn(
          "fixed bottom-3 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1rem)] transition-all duration-300",
          hudVisible && tourPhase === "done"
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-3 pointer-events-none"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ink-frame-sm bg-card/95 backdrop-blur-sm rounded-sm">
          <div className="px-2 py-1.5 flex items-center gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden font-mono text-xs font-bold whitespace-nowrap">
          <button
            type="button"
            onClick={scrollToActiveDoor}
            aria-label="Jump to current level"
            title="Jump to current active door"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <Crosshair className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Current</span>
          </button>
          <button
            type="button"
            onClick={() => setVaultNodeId(activeNode?.id ?? null)}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] bg-primary text-primary-foreground border-2 border-frame shadow-[2px_2px_0_hsl(var(--shadow-ink))] hover:bg-primary/90 px-2.5 py-1 rounded-sm inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors", FOCUS_CLASS)}
          >
            Icons (16)
          </button>
          <button
            type="button"
            onClick={handleCycleStyle}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center cursor-pointer shrink-0", FOCUS_CLASS)}
            title="Cycle Mix / Mode SVGs / Weird Doodles"
          >
            {STYLE_LABELS[iconStyle]}
          </button>
          <button
            type="button"
            onClick={handleReroll}
            aria-label="Shuffle mood-matched icons"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] p-1.5 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <Dices className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenQuickForge}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Subject
          </button>
          <button
            type="button"
            onClick={() => setShowModesDock(true)}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            Modes
          </button>
          {onOpenTheme && (
            <button
              type="button"
              onClick={onOpenTheme}
              aria-label="Switch color theme"
              title="Switch color theme (12 print editions)"
              className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Theme</span>
            </button>
          )}
          <button
            type="button"
            onClick={onShowStats}
            aria-label="Stats"
            title="Stats"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Stats</span>
          </button>
          <Link
            href="/analytics"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep text-muted-foreground hover:text-foreground inline-flex items-center justify-center shrink-0", FOCUS_CLASS)}
          >
            Lab
          </Link>
          <button
            type="button"
            onClick={() => startTour(true)}
            aria-label="Open 3-step roadmap tour"
            title="Replay 3-step tour"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Tour</span>
          </button>
          </div>
        </div>
      </div>

      {/* Transient Feedback Toast (bottom clear of 44px mobile dock, top on desktop) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-auto sm:top-20 left-1/2 -translate-x-1/2 z-[80] ink-stamp bg-foreground text-background border-2 border-primary px-4 py-2 text-xs shadow-ink-sm max-w-[90vw] text-center"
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
