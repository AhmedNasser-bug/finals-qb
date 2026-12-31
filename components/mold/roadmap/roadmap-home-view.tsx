"use client"

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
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
import { useNodePopoverPosition } from "@/components/mold/roadmap/use-node-popover-position"
import { RoadmapIconVaultModal } from "@/components/mold/roadmap/roadmap-icon-vault-modal"
import { RoadmapPlaygroundModal } from "@/components/mold/roadmap/roadmap-playground-modal"
import { RoadmapToolsModal } from "@/components/mold/roadmap/roadmap-tools-modal"
import {
  RoadmapTopBar,
  PRESET_ORDER,
  PRESET_LABELS,
} from "@/components/mold/roadmap/roadmap-top-bar"
import { RoadmapTourDialog } from "@/components/mold/roadmap/roadmap-tour-dialog"
import {
  RoadmapBottomDock,
  STYLE_ORDER,
} from "@/components/mold/roadmap/roadmap-bottom-dock"
import type {
  FullSubjectData,
  GameModeId,
  RunRecord,
  SetupConfig,
  StudyGoalPreset,
} from "@/lib/mold-types"

interface RoadmapHomeViewProps {
  subject: FullSubjectData
  runs: RunRecord[]
  dayStreak: number
  onLaunchSession: (mode: GameModeId, config: SetupConfig, roadmapNodeId?: string) => void
  onChangeSubject: () => void
  onOpenQuickForge: () => void
  onShowStats: () => void
  onOpenTheme?: () => void
  onOpenAchievements?: () => void
  onShowEncyclopedia: () => void
  onAddQuestions: () => void
  onShareSubject: () => void
  onDownloadHtml: () => void
  onDownloadPdf: () => void
  onDownloadSolvedPdf: () => void
  onOpenFeedback?: () => void
  unlockedCount?: number
  totalAchievementsCount?: number
}

export function RoadmapHomeView({
  subject,
  runs,
  dayStreak,
  onLaunchSession,
  onChangeSubject,
  onOpenQuickForge,
  onShowStats,
  onOpenTheme,
  onOpenAchievements,
  onShowEncyclopedia,
  onAddQuestions,
  onShareSubject,
  onDownloadHtml,
  onDownloadPdf,
  onDownloadSolvedPdf,
  onOpenFeedback,
  unlockedCount,
  totalAchievementsCount,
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
  const [showPlayground, setShowPlayground] = useState(false)
  const [showToolsModal, setShowToolsModal] = useState(false)
  const [showSubjectPopover, setShowSubjectPopover] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [tourPhase, setTourPhase] = useState<RoadmapTourPhase>(() =>
    typeof window !== "undefined" && !hasSeenRoadmapIntro(subject.id) ? "overview" : "done"
  )
  const containerRef = useRef<HTMLDivElement | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const prevSubjectIdRef = useRef(subject.id)

  const showNotice = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const scrollToActiveDoor = useCallback(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return
    const el = document.querySelector('[data-roadmap-active="true"]')
    if (!el) return
    const rect = el.getBoundingClientRect()
    const targetTop = Math.max(
      0,
      window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2
    )
    if (Math.abs(window.scrollY - targetTop) > 20) {
      window.scrollTo({ top: targetTop, behavior: "smooth" })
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

  const startTour = useCallback(
    (forceReplay = false) => {
      if (!forceReplay && hasSeenRoadmapIntro(subject.id)) {
        setTourPhase("done")
        return
      }
      setSelectedNodeId(null)
      setShowSubjectPopover(false)
      setTourPhase("overview")
    },
    [subject.id]
  )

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
  const popoverAnchor = useNodePopoverPosition(
    containerRef,
    tourPhase === "done" ? selectedNodeId : null,
    roadmap.zones.length
  )

  const hudVisible = tourPhase === "ready" || tourPhase === "done"

  const handleFocusCurrentDoor = useCallback(() => {
    scrollToActiveDoor()
    setShowSubjectPopover(false)
    if (!activeNode) return
    setSelectedNodeId((prev) => {
      if (prev === activeNode.id) {
        showNotice(`Current level: ${activeNode.shortTitle}`)
        return prev
      }
      return activeNode.id
    })
  }, [activeNode, scrollToActiveDoor, showNotice])

  const handleCyclePreset = () => {
    const next = PRESET_ORDER[(PRESET_ORDER.indexOf(preset) + 1) % PRESET_ORDER.length] ?? "finals_prep"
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

  const termCount = useMemo(
    () =>
      Object.values(subject.terminology ?? {}).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [subject.terminology]
  )

  const handleQuickSwitch = (courseId: string) => {
    setShowSubjectPopover(false)
    if (courseId === subject.id) return
    router.push(`/?subject=${encodeURIComponent(courseId)}`)
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full flex flex-col min-h-[calc(100vh-1.5rem)] pb-28 sm:pb-24"
      onClick={() => {
        setSelectedNodeId(null)
        setShowSubjectPopover(false)
      }}
    >
      <RoadmapTopBar
        hudVisible={hudVisible}
        subjectId={subject.id}
        subjectName={subject.name}
        preset={preset}
        dayStreak={dayStreak}
        readinessPct={roadmap.readinessPct}
        completedCount={roadmap.completedCount}
        totalCount={roadmap.totalCount}
        completedMilestones={roadmap.completedMilestones}
        totalMilestones={roadmap.totalMilestones}
        showSubjectPopover={showSubjectPopover}
        quickSwitchCourses={quickSwitchCourses}
        onChangeSubject={onChangeSubject}
        onToggleSubjectPopover={() => setShowSubjectPopover((prev) => !prev)}
        onCloseSubjectPopover={() => setShowSubjectPopover(false)}
        onQuickSwitch={handleQuickSwitch}
        onCyclePreset={handleCyclePreset}
      />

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

      {selectedNode && tourPhase === "done" && (
        popoverAnchor ? (
          <div
            className="absolute z-40 w-[min(24rem,calc(100%-1.5rem))]"
            style={{ left: popoverAnchor.left, top: popoverAnchor.top }}
          >
            <RoadmapNodeBubble
              key={selectedNode.id}
              node={selectedNode}
              anchorSide={popoverAnchor.side}
              beakOffsetY={popoverAnchor.beakOffsetY}
              onStart={(mode, cfg, nodeId) => onLaunchSession(mode, cfg, nodeId)}
              onOpenVault={(nodeId) => {
                setSelectedNodeId(null)
                setVaultNodeId(nodeId)
              }}
              onClose={() => setSelectedNodeId(null)}
            />
          </div>
        ) : (
          <div className="fixed bottom-24 left-3 right-3 z-40 flex justify-center pointer-events-none">
            <div className="pointer-events-auto w-full max-w-sm">
              <RoadmapNodeBubble
                key={selectedNode.id}
                node={selectedNode}
                onStart={(mode, cfg, nodeId) => onLaunchSession(mode, cfg, nodeId)}
                onOpenVault={(nodeId) => {
                  setSelectedNodeId(null)
                  setVaultNodeId(nodeId)
                }}
                onClose={() => setSelectedNodeId(null)}
              />
            </div>
          </div>
        )
      )}

      {tourPhase !== "done" && activeNode && (
        <RoadmapTourDialog
          tourPhase={tourPhase}
          activeNode={activeNode}
          onChangePhase={setTourPhase}
          onFinishTour={finishTour}
          onLaunchSession={onLaunchSession}
        />
      )}

      <RoadmapBottomDock
        visible={hudVisible && tourPhase === "done"}
        onScrollToActive={handleFocusCurrentDoor}
        onOpenPlayground={() => setShowPlayground(true)}
        onOpenQuickForge={onOpenQuickForge}
        onOpenAchievements={onOpenAchievements}
        unlockedCount={unlockedCount}
        totalAchievementsCount={totalAchievementsCount}
        onShowStats={onShowStats}
        onOpenTools={() => setShowToolsModal(true)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-auto sm:top-20 left-1/2 -translate-x-1/2 z-[80] ink-stamp bg-foreground text-background border-2 border-primary px-4 py-2 text-xs shadow-ink-sm max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}

      {vaultNode && vaultNodeId !== null && (
        <RoadmapIconVaultModal
          targetNodeTitle={vaultNode.title}
          currentIconId={vaultNode.icon.id}
          onPick={handleEquipIcon}
          onClose={() => setVaultNodeId(null)}
        />
      )}

      {showPlayground && (
        <RoadmapPlaygroundModal
          subject={subject}
          onLaunch={(mode, cfg) => {
            setShowPlayground(false)
            onLaunchSession(mode, cfg)
          }}
          onClose={() => setShowPlayground(false)}
        />
      )}

      {showToolsModal && (
        <RoadmapToolsModal
          subjectName={subject.name}
          termCount={termCount}
          iconStyle={iconStyle}
          onDownloadHtml={onDownloadHtml}
          onDownloadPdf={onDownloadPdf}
          onDownloadSolvedPdf={onDownloadSolvedPdf}
          onShowEncyclopedia={onShowEncyclopedia}
          onAddQuestions={onAddQuestions}
          onShareSubject={onShareSubject}
          onOpenTheme={onOpenTheme}
          onOpenVault={() => setVaultNodeId(activeNode?.id ?? null)}
          onCycleStyle={handleCycleStyle}
          onReroll={handleReroll}
          onReplayTour={() => startTour(true)}
          onOpenFeedback={onOpenFeedback}
          onClose={() => setShowToolsModal(false)}
        />
      )}
    </div>
  )
}
