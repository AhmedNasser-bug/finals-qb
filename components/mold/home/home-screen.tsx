"use client"

import { useState, useEffect, useMemo, useRef } from "react"

import { PerformanceTable } from "@/components/mold/home/performance-table"
import { GameRunner } from "@/components/mold/game/game-runner"
import { AchievementGallery } from "@/components/mold/achievement/achievement-gallery"
import { EncyclopediaOverlay } from "@/components/mold/common/encyclopedia-overlay"
import { ShareModal } from "@/components/mold/common/share-modal"
import dynamic from "next/dynamic"
import { Footer } from "@/components/mold/common/footer"
import { InkHingeDivider } from "@/components/mold/common/ink-ornaments"
import { useAchievements } from "@/lib/achievement-engine"
import { toSubjectData } from "@/lib/subject-persistence"
import { downloadSubjectHtml, downloadSubjectPdf, downloadSubjectSolvedPdf } from "@/lib/subject/subject-sharing"
import { resolveStudyCohort, setStudyCohortOverride } from "@/lib/study/study-cohort"
import { getOrRecordSubjectFirstSeenMs, trackStudyEvent } from "@/lib/study/study-client"
import { computeHakeGain } from "@/lib/study/pedagogical-metrics"
import { buildSubjectRoadmap } from "@/lib/roadmap/roadmap-engine"
import { computeCategoryRecallabilities } from "@/lib/game/recallability"
import { telemetryCollector } from "@/lib/telemetry/telemetry-collector"
import {
  StudyFeedbackModal,
  FEEDBACK_STORAGE_PREFIX,
} from "@/components/mold/roadmap/study-feedback-modal"
import type { FeedbackTriggerReason } from "@/lib/study/study-types"

const SubjectImporter = dynamic(
  () => import("@/components/mold/subject/subject-importer").then((mod) => mod.SubjectImporter),
  { ssr: false }
)

import { AddQuestionsWizard } from "@/components/mold/home/add-questions-wizard"
import { RoadmapHomeView } from "@/components/mold/roadmap/roadmap-home-view"
import { QuickSubjectForgeModal } from "@/components/mold/roadmap/quick-subject-forge-modal"

import { TopNavBar } from "@/components/mold/home/top-nav-bar"
import { SideNavBar } from "@/components/mold/home/side-nav-bar"
import { BottomMobileNav } from "@/components/mold/home/bottom-mobile-nav"
import { HeaderWell } from "@/components/mold/home/header-well"
import { StatsScreen } from "@/components/mold/home/stats-screen"
import { useStats } from "@/lib/game/stats-context"
import { usePageLayout } from "@/lib/layouts/layout-context"
import { ThemeSwitcherModal } from "@/components/mold/common/theme-switcher-modal"
import { LayoutSwitcherModal } from "@/components/mold/common/layout-switcher-modal"
import { MobileBottomNavBar } from "@/components/mold/home/home-screen-components"
import { MainContentGrid } from "@/components/mold/home/home-screen-blocks"
import type { AppView } from "@/components/mold/home/home-screen-types"

import {
  type GameModeId,
  type SetupConfig,
  type GameConfig,
  type RunRecord,
  type StudyCohort,
} from "@/lib/mold-types"
import type { FullSubjectData } from "@/lib/mold-types"

import { useSafeAuth } from "@/lib/user-storage"

interface HomeScreenProps {
  /** The currently active FullSubjectData, chosen by the root orchestrator. */
  activeSubject: FullSubjectData
  /** All subjects in the store — passed down so the importer can check for duplicate ids. */
  allSubjectIds: string[]
  /** Called when the user imports a new subject from the home screen header. */
  onAddSubject: (subject: FullSubjectData) => void
  /** Called when the user clicks "Change Subject" in the header. */
  onChangeSubject: () => void
}

export function HomeScreen({
  activeSubject,
  allSubjectIds,
  onAddSubject,
  onChangeSubject,
}: HomeScreenProps) {
  const { userId } = useSafeAuth()
  const [view, setView]               = useState<AppView>("home")
  const [activeConfig, setActiveConfig] = useState<GameConfig | null>(null)
  const [showGallery, setShowGallery]       = useState(false)
  const [showEncyclopedia, setShowEncyclopedia] = useState(false)
  const [showImporter, setShowImporter]     = useState(false)
  const [showQuickForge, setShowQuickForge] = useState(false)
  const [showAiWizard, setShowAiWizard]     = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showThemeModal, setShowThemeModal] = useState(false)
  const [showLayoutModal, setShowLayoutModal] = useState(false)
  const [feedbackTrigger, setFeedbackTrigger] = useState<FeedbackTriggerReason | null>(null)
  const [cohort, setCohort] = useState<StudyCohort | null>(() =>
    typeof window !== "undefined" ? resolveStudyCohort(window.location.search) : null
  )
  const landedAtRef = useRef<number>(Date.now())
  const firstDrillTrackedRef = useRef<string | null>(null)
  const landedTrackedRef = useRef<string | null>(null)
  const pendingFeedbackCheckRef = useRef(false)
  const lastFrictionCountRef = useRef(0)

  const { activeLayout } = usePageLayout()
  const { runs, dayStreak, stats, recordSession, setSubjectId } = useStats()
  const { achievements, syncSubjectAchievements } = useAchievements()
  const latestRunsRef = useRef<RunRecord[]>(runs)
  useEffect(() => {
    latestRunsRef.current = runs
  }, [runs])

  // Seed achievement definitions and synchronize subject-scoped stats on mount / subject change.
  useEffect(() => {
    setSubjectId(activeSubject.id)
    syncSubjectAchievements(activeSubject)
  }, [activeSubject.id, setSubjectId, syncSubjectAchievements])

  // Synchronize A/B study cohort on navigation / subject change & record session_landed
  useEffect(() => {
    const resolved = resolveStudyCohort(window.location.search)
    setCohort(resolved)
    landedAtRef.current = Date.now()
    getOrRecordSubjectFirstSeenMs(activeSubject.id)

    const landKey = `${activeSubject.id}:${resolved}`
    if (landedTrackedRef.current !== landKey) {
      landedTrackedRef.current = landKey
      trackStudyEvent({
        subjectId: activeSubject.id,
        cohort: resolved,
        eventType: "session_landed",
        studyGoal: activeSubject.config.studyGoal,
      })
    }
  }, [activeSubject.id, activeSubject.config.studyGoal])
  
  const subjectData = toSubjectData(activeSubject)

  const [selectedMode, setSelectedMode] = useState<GameModeId>("speedrun")
  const [config, setConfig] = useState<SetupConfig>({
    timeLimitEnabled: true,
    hintsEnabled: false,
    questionCount: 20,
    selectedCategory: null,
  })

  // Memoize top achievements for high-contrast lock display
  const topAchievements = useMemo(() => {
    return achievements.slice(0, 3)
  }, [achievements])

  const unlockedCount = useMemo(() => {
    return achievements.filter((a) => a.unlockedAt !== null).length
  }, [achievements])

  const firstConceptInfo = useMemo(() => {
    if (!feedbackTrigger) return { title: "Unit 01", done: false }
    try {
      const recallMap = computeCategoryRecallabilities(
        activeSubject.questions,
        activeSubject.id,
        subjectData.categories
      )
      const rm = buildSubjectRoadmap(activeSubject, runs, recallMap)
      return {
        title: rm.zones[0]?.title ?? "Unit 01",
        done: Boolean(rm.zones[0]?.milestoneDone),
      }
    } catch {
      return { title: "Unit 01", done: false }
    }
  }, [feedbackTrigger, activeSubject, subjectData.categories, runs])

  const totalAchievementsCount = achievements.length

  const visualAccuracyPct = stats.averageScore || 0

  function handleConfigChange(patch: Partial<SetupConfig>) {
    setConfig((prev) => ({ ...prev, ...patch }))
  }

  // Handle active mode selection card taps
  function handleModeSelect(id: GameModeId) {
    setSelectedMode(id)
    if (id !== "practice") {
      setConfig((prev) => ({ ...prev, selectedCategory: null }))
    }
  }

  function recordFirstDrillIfNeeded(mode: GameModeId) {
    if (firstDrillTrackedRef.current === activeSubject.id) return
    firstDrillTrackedRef.current = activeSubject.id
    const activeCohort: StudyCohort = cohort ?? "B"
    trackStudyEvent({
      subjectId: activeSubject.id,
      cohort: activeCohort,
      eventType: "first_drill_started",
      durationMs: Math.max(0, Date.now() - landedAtRef.current),
      mode,
      studyGoal: activeSubject.config.studyGoal,
    })
  }

  function handleSwitchCohort(next: StudyCohort) {
    setStudyCohortOverride(next)
    setCohort(next)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      url.searchParams.set("ab", next)
      window.history.replaceState({}, "", url.pathname + url.search)
    }
  }

  function handleLaunchFromRoadmap(
    mode: GameModeId,
    nextConfig: SetupConfig,
    roadmapNodeId?: string
  ) {
    recordFirstDrillIfNeeded(mode)
    setSelectedMode(mode)
    setConfig(nextConfig)
    setActiveConfig({
      ...nextConfig,
      mode,
      subjectId: activeSubject.id,
      ...(roadmapNodeId ? { roadmapNodeId } : {}),
    })
    setView("game")
  }

  function handleInitialize() {
    recordFirstDrillIfNeeded(selectedMode)
    const gameConfig: GameConfig = {
      ...config,
      mode: selectedMode,
      subjectId: activeSubject.id,
    }
    setActiveConfig(gameConfig)
    setView("game")
  }

  // Global Escape Key to Close Overlays
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showGallery) setShowGallery(false)
        else if (showEncyclopedia) setShowEncyclopedia(false)
        else if (showImporter) setShowImporter(false)
        else if (showQuickForge) setShowQuickForge(false)
        else if (showAiWizard) setShowAiWizard(false)
        else if (showShareModal) setShowShareModal(false)
        else if (showThemeModal) setShowThemeModal(false)
        else if (showLayoutModal) setShowLayoutModal(false)
      }
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [showGallery, showEncyclopedia, showImporter, showQuickForge, showAiWizard, showShareModal, showThemeModal, showLayoutModal])

  // Home Screen Global Hotkeys (1-7 for Modes, Enter to Initialize) — Control A only
  useEffect(() => {
    if (view !== "home" || cohort !== "A" || showGallery || showEncyclopedia || showImporter || showQuickForge || showAiWizard || showShareModal) return

    const handleHomeKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return
      }

      const MODES_MAP: GameModeId[] = [
        "speedrun",
        "blitz",
        "hardcore",
        "survival",
        "practice",
        "flashcards",
        "full-revision",
      ]

      const keyNum = parseInt(e.key, 10)
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= MODES_MAP.length) {
        e.preventDefault()
        handleModeSelect(MODES_MAP[keyNum - 1])
        return
      }

      if (e.key === "/") {
        e.preventDefault()
        setShowEncyclopedia(true)
        return
      }

      if (e.key === "Enter") {
        e.preventDefault()
        handleInitialize()
        return
      }
    }

    window.addEventListener("keydown", handleHomeKeyDown)
    return () => window.removeEventListener("keydown", handleHomeKeyDown)
  }, [view, cohort, showGallery, showEncyclopedia, showImporter, showQuickForge, showAiWizard, selectedMode, config, activeSubject.id])

  function handleRunSaved(run: RunRecord) {
    const prevRuns = runs
    const updatedRuns = [run, ...prevRuns]
    latestRunsRef.current = updatedRuns
    pendingFeedbackCheckRef.current = true
    recordSession(run)

    const baselineRun = prevRuns.length > 0 ? prevRuns[prevRuns.length - 1] : null
    const hakeGain = baselineRun ? computeHakeGain(baselineRun.score, run.score) : null
    const firstSeenMs = getOrRecordSubjectFirstSeenMs(activeSubject.id)
    const timeToMasterySec =
      run.score >= 80 ? Math.max(1, Math.round((Date.now() - firstSeenMs) / 1000)) : undefined

    const allFriction = telemetryCollector
      .getEvents({ subjectId: activeSubject.id })
      .filter(
        (e) =>
          e.type === "rage_click" ||
          e.type === "dead_click" ||
          e.type === "excessive_scroll"
      ).length
    const frictionDelta = Math.max(0, allFriction - lastFrictionCountRef.current)
    lastFrictionCountRef.current = allFriction

    const cm = run.cognitiveMetrics
    const activeCohort: StudyCohort = cohort ?? "B"
    trackStudyEvent({
      subjectId: activeSubject.id,
      cohort: activeCohort,
      eventType: "run_completed",
      scorePct: run.score,
      baselineScorePct: baselineRun?.score,
      hakeGain: hakeGain ?? undefined,
      timeToMasterySec,
      mode: run.mode,
      durationMs: run.timeTaken > 0 ? run.timeTaken * 1000 : undefined,
      studyGoal: activeSubject.config.studyGoal,
      frictionCount: frictionDelta > 0 ? frictionDelta : undefined,
      ...(cm
        ? {
            meanLatencyMs: cm.meanLatencyMs,
            latencyStdMs: cm.latencyStdMs,
            firstTouchLatencyMs: cm.firstTouchLatencyMs,
            hesitationIndex: cm.hesitationIndex,
            latencySlopeMs: cm.latencySlopeMs,
            errorRatePct: cm.errorRatePct,
            optionSwitchRate: cm.optionSwitchRate,
            scaffoldingRate: cm.scaffoldingRate,
            hintsUsed: cm.hintsUsed,
            bestStreak: cm.bestStreak,
            answeredCount: cm.answeredCount,
          }
        : {}),
    })

    // Detect milestone unlock delta for roadmap analytics
    try {
      const recallMap = computeCategoryRecallabilities(
        activeSubject.questions,
        activeSubject.id,
        subjectData.categories
      )
      const before = buildSubjectRoadmap(activeSubject, prevRuns, recallMap)
      const after = buildSubjectRoadmap(activeSubject, updatedRuns, recallMap)
      if (after.completedMilestones > before.completedMilestones) {
        trackStudyEvent({
          subjectId: activeSubject.id,
          cohort: activeCohort,
          eventType: "milestone_unlocked",
          nodeIndex: after.completedMilestones - 1,
          studyGoal: activeSubject.config.studyGoal,
        })
      }
    } catch {
      // non-fatal analytics guard
    }
  }

  function handleReturnHome() {
    setView("home")
    setActiveConfig(null)
    if (pendingFeedbackCheckRef.current && typeof window !== "undefined") {
      pendingFeedbackCheckRef.current = false
      let alreadyHandled = false
      try {
        alreadyHandled = Boolean(
          window.localStorage.getItem(`${FEEDBACK_STORAGE_PREFIX}${activeSubject.id}`)
        )
      } catch {
        alreadyHandled = false
      }
      if (!alreadyHandled) {
        try {
          const snapshotRuns = latestRunsRef.current
          const recallMap = computeCategoryRecallabilities(
            activeSubject.questions,
            activeSubject.id,
            subjectData.categories
          )
          const rm = buildSubjectRoadmap(activeSubject, snapshotRuns, recallMap)
          if (rm.zones[0]?.milestoneDone) {
            setFeedbackTrigger("first_concept_done")
          } else if (snapshotRuns.length >= 3) {
            setFeedbackTrigger("three_plays")
          }
        } catch {
          // non-fatal feedback check guard
        }
      }
    }
  }

  function handleImport(subject: FullSubjectData) {
    setShowImporter(false)
    setShowQuickForge(false)
    onAddSubject(subject)
  }

  if (view === "game" && activeConfig) {
    return (
      <GameRunner
        config={activeConfig}
        subject={activeSubject}
        runs={runs}
        onReturnHome={handleReturnHome}
        onRunSaved={handleRunSaved}
      />
    )
  }

  if (cohort === null) {
    return (
      <main
        className="min-h-screen tex-surface bg-background"
        aria-busy="true"
        aria-label="Loading workspace"
      />
    )
  }

  const LayoutComponent = activeLayout.Component
  const isSidebarlessLayout =
    activeLayout.id === "zen-minimal-dock" || activeLayout.id === "zen-focus"
  const quickToolsVisibilityClass = isSidebarlessLayout
    ? "hidden sm:flex"
    : activeLayout.id === "split-terminal"
      ? "hidden sm:flex lg:hidden"
      : "hidden sm:flex md:hidden"

  const isRoadmapView = cohort === "B" && view === "home"

  function handleOpenGallery() {
    setShowGallery(true)
    trackStudyEvent({
      subjectId: activeSubject.id,
      cohort: cohort ?? "B",
      eventType: "achievement_gallery_opened",
    })
  }

  if (isRoadmapView) {
    return (
      <>
        <main className="min-h-screen tex-surface text-foreground px-3.5 sm:px-6 py-3 flex flex-col">
          <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col">
            <RoadmapHomeView
              subject={activeSubject}
              runs={runs}
              dayStreak={dayStreak}
              onLaunchSession={handleLaunchFromRoadmap}
              onChangeSubject={onChangeSubject}
              onOpenQuickForge={() => setShowQuickForge(true)}
              onShowStats={() => setView("stats")}
              onOpenTheme={() => setShowThemeModal(true)}
              onOpenAchievements={handleOpenGallery}
              onShowEncyclopedia={() => setShowEncyclopedia(true)}
              onAddQuestions={() => setShowAiWizard(true)}
              onShareSubject={() => setShowShareModal(true)}
              onDownloadHtml={() => downloadSubjectHtml(activeSubject)}
              onDownloadPdf={() => downloadSubjectPdf(activeSubject)}
              onDownloadSolvedPdf={() => downloadSubjectSolvedPdf(activeSubject)}
              onOpenFeedback={() => setFeedbackTrigger("manual")}
              unlockedCount={unlockedCount}
              totalAchievementsCount={totalAchievementsCount}
            />
          </div>
        </main>

        {showGallery && <AchievementGallery onClose={() => setShowGallery(false)} />}

        {showEncyclopedia && (
          <EncyclopediaOverlay
            subject={activeSubject}
            onClose={() => setShowEncyclopedia(false)}
          />
        )}

        {showQuickForge && (
          <QuickSubjectForgeModal
            existingIds={allSubjectIds}
            onCreated={handleImport}
            onOpenFullImporter={() => {
              setShowQuickForge(false)
              setShowImporter(true)
            }}
            onClose={() => setShowQuickForge(false)}
          />
        )}

        {showImporter && (
          <SubjectImporter
            onImport={handleImport}
            onCancel={() => setShowImporter(false)}
            existingIds={allSubjectIds}
          />
        )}

        {showAiWizard && (
          <AddQuestionsWizard
            activeSubject={activeSubject}
            onMerge={(mergedSubject) => {
              setShowAiWizard(false)
              onAddSubject(mergedSubject)
            }}
            onCancel={() => setShowAiWizard(false)}
          />
        )}

        {showShareModal && (
          <ShareModal
            subject={activeSubject}
            onClose={() => setShowShareModal(false)}
          />
        )}

        {showThemeModal && (
          <ThemeSwitcherModal onClose={() => setShowThemeModal(false)} />
        )}

        {showLayoutModal && (
          <LayoutSwitcherModal onClose={() => setShowLayoutModal(false)} />
        )}

        {feedbackTrigger && (
          <StudyFeedbackModal
            subject={activeSubject}
            runs={runs}
            firstConceptTitle={firstConceptInfo.title}
            firstConceptDone={firstConceptInfo.done}
            triggerReason={feedbackTrigger}
            onClose={() => setFeedbackTrigger(null)}
          />
        )}
      </>
    )
  }

  return (
    <>
      <LayoutComponent
        topNav={
          <TopNavBar
            activeSubjectName={activeSubject.name}
            onShowEncyclopedia={() => setShowEncyclopedia(true)}
            onShowGallery={handleOpenGallery}
            onImportNew={() => setShowImporter(true)}
            onAddQuestions={() => setShowAiWizard(true)}
            onDownloadHtml={() => downloadSubjectHtml(activeSubject)}
            onDownloadPdf={() => downloadSubjectPdf(activeSubject)}
            onDownloadSolvedPdf={() => downloadSubjectSolvedPdf(activeSubject)}
            onShowThemeModal={() => setShowThemeModal(true)}
            onShowLayoutModal={() => setShowLayoutModal(true)}
          />
        }
        sidebar={
          <SideNavBar
            subjectId={activeSubject.id}
            activeView={view === "stats" ? "stats" : "home"}
            onShowDashboard={() => setView("home")}
            onShowStats={() => setView("stats")}
            onShowEncyclopedia={() => setShowEncyclopedia(true)}
            onShowGallery={handleOpenGallery}
            onChangeSubject={onChangeSubject}
            onImportNew={() => setShowImporter(true)}
            onAddQuestions={() => setShowAiWizard(true)}
            onInitialize={handleInitialize}
            onDownloadHtml={() => downloadSubjectHtml(activeSubject)}
            onDownloadPdf={() => downloadSubjectPdf(activeSubject)}
            onDownloadSolvedPdf={() => downloadSubjectSolvedPdf(activeSubject)}
            onShowThemeModal={() => setShowThemeModal(true)}
            onShowLayoutModal={() => setShowLayoutModal(true)}
          />
        }
        mobileNav={
          <BottomMobileNav
            view={view}
            setView={setView}
            handleModeSelect={handleModeSelect}
            setShowEncyclopedia={setShowEncyclopedia}
            setShowGallery={setShowGallery}
            onChangeSubject={onChangeSubject}
          />
        }
        footer={<Footer rightText="BUILD 2026.06_CC" />}
      >
        <nav
          aria-label="Quick study tools"
          className={`${quickToolsVisibilityClass} flex-wrap items-center justify-between gap-2 mb-5 px-3 py-2 ink-frame-sm bg-surface-deep rounded-sm font-mono text-[10px] font-bold uppercase tracking-[0.12em]`}
        >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSwitchCohort("B")}
                className="ink-btn-gold px-2.5 py-1 rounded-sm cursor-pointer focus-ring"
              >
                Try Roadmap (B)
              </button>
              <button
                type="button"
                onClick={() => setShowEncyclopedia(true)}
                className="ink-btn bg-card text-foreground hover:bg-primary hover:text-primary-foreground px-2.5 py-1 rounded-sm cursor-pointer focus-ring"
              >
                Encyclopedia
              </button>
              <button
                type="button"
                onClick={onChangeSubject}
                className="ink-btn bg-card text-foreground hover:bg-primary hover:text-primary-foreground px-2.5 py-1 rounded-sm cursor-pointer focus-ring"
              >
                Switch Subject
              </button>
              <button
                type="button"
                onClick={() => setShowAiWizard(true)}
                className="ink-btn bg-card text-foreground hover:bg-primary hover:text-primary-foreground px-2.5 py-1 rounded-sm cursor-pointer focus-ring"
              >
                Add Questions
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => downloadSubjectHtml(activeSubject)}
                className="ink-btn bg-card text-foreground hover:bg-secondary px-2 py-1 rounded-sm cursor-pointer focus-ring"
              >
                HTML Sheet
              </button>
              <button
                type="button"
                onClick={() => downloadSubjectPdf(activeSubject)}
                className="ink-btn bg-card text-foreground hover:bg-secondary px-2 py-1 rounded-sm cursor-pointer focus-ring"
              >
                Questions PDF
              </button>
              <button
                type="button"
                onClick={() => downloadSubjectSolvedPdf(activeSubject)}
                className="ink-btn bg-card text-foreground hover:bg-secondary px-2 py-1 rounded-sm cursor-pointer focus-ring"
              >
                Solved PDF
              </button>
            </div>
          </nav>

        {view === "stats" ? (
          <StatsScreen onReturnHome={() => setView("home")} />
        ) : (
          <>
            {/* Header Well */}
            <HeaderWell
              subjectName={activeSubject.name}
              description={activeSubject.config.description}
              runCount={runs.length}
              visualAccuracyPct={visualAccuracyPct}
              onSwitchToRoadmap={() => handleSwitchCohort("B")}
            />

            <MainContentGrid
              selectedMode={selectedMode}
              handleModeSelect={handleModeSelect}
              handleInitialize={handleInitialize}
              config={config}
              handleConfigChange={handleConfigChange}
              categories={subjectData.categories}
              questions={activeSubject.questions}
              subjectId={activeSubject.id}
              unlockedCount={unlockedCount}
              totalAchievementsCount={totalAchievementsCount}
              topAchievements={topAchievements}
              achievements={achievements}
              setShowGallery={setShowGallery}
            />

            {/* Performance runs table list inside a torn-paper recessed cardstock band */}
            <div className="mt-8">
              <InkHingeDivider seed={0} inline fillClass="fill-surface-deep" />
              <section className="tex-surface-deep border-x-2 border-b-2 border-frame px-4 sm:px-6 pt-6 pb-8 rounded-b-sm">
                <div className="flex items-center gap-4 pb-6 select-none">
                  <div className="flex-1 h-[2px] bg-frame/40" aria-hidden="true" />
                  <span className="ink-stamp bg-card text-foreground border-frame px-3 py-1 text-[10px] tracking-[0.16em] shadow-ink-sm whitespace-nowrap">
                    QUIZ HISTORY
                  </span>
                  <div className="flex-1 h-[2px] bg-frame/40" aria-hidden="true" />
                </div>

                <PerformanceTable runs={runs} stats={stats} />
              </section>
            </div>
          </>
        )}
      </LayoutComponent>

      {showGallery && <AchievementGallery onClose={() => setShowGallery(false)} />}

      {showEncyclopedia && (
        <EncyclopediaOverlay
          subject={activeSubject}
          onClose={() => setShowEncyclopedia(false)}
        />
      )}

      {showQuickForge && (
        <QuickSubjectForgeModal
          existingIds={allSubjectIds}
          onCreated={handleImport}
          onOpenFullImporter={() => {
            setShowQuickForge(false)
            setShowImporter(true)
          }}
          onClose={() => setShowQuickForge(false)}
        />
      )}

      {showImporter && (
        <SubjectImporter
          onImport={handleImport}
          onCancel={() => setShowImporter(false)}
          existingIds={allSubjectIds}
        />
      )}

      {showAiWizard && (
        <AddQuestionsWizard
          activeSubject={activeSubject}
          onMerge={(mergedSubject) => {
            setShowAiWizard(false)
            onAddSubject(mergedSubject)
          }}
          onCancel={() => setShowAiWizard(false)}
        />
      )}

      {showThemeModal && (
        <ThemeSwitcherModal onClose={() => setShowThemeModal(false)} />
      )}

      {showLayoutModal && (
        <LayoutSwitcherModal onClose={() => setShowLayoutModal(false)} />
      )}
    </>
  )
}
