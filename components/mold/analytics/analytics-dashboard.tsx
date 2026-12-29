"use client"

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react"
import Link from "next/link"
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Zap,
  MousePointer,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Gauge,
  Flame,
  MousePointerClick,
  SlidersHorizontal,
  RefreshCw,
  Terminal,
  History,
  Play,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  computeLiveLighthouseReport,
  getInitialLighthouseReport,
  type AuditItem,
  type LighthouseAuditReport,
  type MetricDetail,
} from "@/lib/analytics/lighthouse-service"
import {
  getBehavioralTelemetrySummary,
  attachFrictionDetector,
} from "@/lib/analytics/clarity-bridge"
import { telemetryCollector } from "@/lib/telemetry/telemetry-collector"
import { loadSubjectRuns, loadAllSubjectRuns } from "@/lib/utils/user-storage"
import { loadSubjects } from "@/lib/subject-persistence"
import { PRELOADED_COURSES } from "@/components/landing/landing-data"
import type { CognitiveTelemetryEvent } from "@/lib/telemetry/telemetry-types"
import { formatLabel, gradeColor, modeLabel, type RunRecord } from "@/lib/mold-types"
import { PedagogicalStudyPanel } from "@/components/mold/analytics/pedagogical-study-panel"

type ActiveTab = "clarity" | "lighthouse" | "stream" | "pedagogical"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const ANALYTICS_TABS: ReadonlyArray<{ id: ActiveTab; label: string; isStream?: boolean }> = [
  { id: "clarity", label: "1. BEHAVIORAL RUM (CLARITY)" },
  { id: "lighthouse", label: "2. GOOGLE LIGHTHOUSE AUDIT" },
  { id: "stream", label: "3. LIVE EVENT STREAM", isStream: true },
  { id: "pedagogical", label: "4. PEDAGOGICAL & A/B STUDY" },
]

function getScoreStatusMeta(score: number) {
  if (score >= 90) {
    return {
      label: "PASS",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      barClass: "bg-status-success",
      Icon: CheckCircle2,
    }
  }
  if (score >= 50) {
    return {
      label: "AVERAGE",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      barClass: "bg-status-warning",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "FAIL",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    barClass: "bg-status-danger",
    Icon: XCircle,
  }
}

function getFrictionStatusMeta(index: number) {
  if (index <= 5) {
    return {
      label: "OPTIMAL (≤5%)",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      barClass: "bg-status-success",
      Icon: CheckCircle2,
    }
  }
  if (index <= 25) {
    return {
      label: "FRICTION PRESENT",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      barClass: "bg-status-warning",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "HIGH FRICTION",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    barClass: "bg-status-danger",
    Icon: XCircle,
  }
}

function getCwvStatusMeta(status: MetricDetail["status"]) {
  if (status === "good") {
    return {
      label: "GOOD",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      Icon: CheckCircle2,
    }
  }
  if (status === "needs-improvement") {
    return {
      label: "NEEDS WORK",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "POOR",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    Icon: XCircle,
  }
}

function getFcpBadgeMeta(fcpMs: number) {
  if (fcpMs < 1800) {
    return {
      label: "PASS",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      dotClass: "bg-status-success",
      Icon: CheckCircle2,
    }
  }
  if (fcpMs < 3000) {
    return {
      label: "NEEDS WORK",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      dotClass: "bg-status-warning",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "POOR",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    dotClass: "bg-status-danger",
    Icon: XCircle,
  }
}

function getAuditStatusMeta(status: AuditItem["status"]) {
  if (status === "pass") {
    return {
      iconClass: "text-status-success",
      savingsClass: "bg-status-success text-status-success-foreground border-frame",
      label: "Pass",
      Icon: CheckCircle2,
    }
  }
  if (status === "opportunity") {
    return {
      iconClass: "text-status-warning",
      savingsClass: "bg-status-warning text-status-warning-foreground border-frame",
      label: "Opportunity",
      Icon: AlertTriangle,
    }
  }
  return {
    iconClass: "text-status-info",
    savingsClass: "bg-status-info text-status-info-foreground border-frame",
    label: "Diagnostic",
    Icon: Info,
  }
}

function getRunAccuracyColor(score: number) {
  if (score >= 80) return "text-status-success"
  if (score >= 60) return "text-status-warning"
  return "text-status-danger"
}

function getEventTypeMeta(type: CognitiveTelemetryEvent["type"]) {
  if (type === "rage_click") {
    return {
      badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
      Icon: Flame,
    }
  }
  if (type === "dead_click") {
    return {
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      Icon: MousePointerClick,
    }
  }
  if (type === "excessive_scroll") {
    return {
      badgeClass: "bg-status-info text-status-info-foreground border-frame",
      Icon: SlidersHorizontal,
    }
  }
  if (type === "quick_back") {
    return {
      badgeClass: "bg-foreground text-background border-frame",
      Icon: RotateCcw,
    }
  }
  return {
    badgeClass: "bg-primary text-primary-foreground border-frame",
    Icon: Activity,
  }
}

export function AnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("clarity")
  const [report, setReport] = useState<LighthouseAuditReport>(() => getInitialLighthouseReport())
  const [selectedSubject, setSelectedSubject] = useState<string>("all")
  const [isAuditing, setIsAuditing] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [recentEvents, setRecentEvents] = useState<CognitiveTelemetryEvent[]>([])
  const [actualRuns, setActualRuns] = useState<RunRecord[]>([])
  const [subjectOptions, setSubjectOptions] = useState<Array<{ id: string; name: string }>>(() =>
    PRELOADED_COURSES.map((c) => ({ id: c.id, name: c.name }))
  )
  const tabRefs = useRef<Partial<Record<ActiveTab, HTMLButtonElement | null>>>({})

  // Refresh subject filter options with custom subjects and stored run IDs
  const refreshSubjectOptions = useCallback(() => {
    const byId = new Map<string, string>()
    for (const c of PRELOADED_COURSES) {
      byId.set(c.id, c.name)
    }
    try {
      for (const s of loadSubjects()) {
        if (s?.id && !byId.has(s.id)) {
          byId.set(s.id, s.name || formatLabel(s.id))
        }
      }
    } catch {
      // ignore storage errors
    }
    try {
      for (const run of loadAllSubjectRuns()) {
        if (run?.subjectId && !byId.has(run.subjectId)) {
          byId.set(run.subjectId, formatLabel(run.subjectId))
        }
      }
    } catch {
      // ignore storage errors
    }
    setSubjectOptions(Array.from(byId.entries()).map(([id, name]) => ({ id, name })))
  }, [])

  // Refresh live data from browser environment
  const refreshTelemetryAndRuns = useCallback(() => {
    const subj = selectedSubject === "all" ? undefined : selectedSubject
    setRecentEvents(telemetryCollector.getEvents(subj ? { subjectId: subj } : undefined))
    setActualRuns(subj ? loadSubjectRuns(subj) : loadAllSubjectRuns())
    refreshSubjectOptions()
  }, [selectedSubject, refreshSubjectOptions])

  // Initial mount: attach passive friction detector and compute live audit
  useEffect(() => {
    setHasMounted(true)
    const cleanup = attachFrictionDetector(
      selectedSubject === "all" ? "human-computer-interaction" : selectedSubject
    )
    refreshTelemetryAndRuns()
    setReport(computeLiveLighthouseReport())

    const unsub = telemetryCollector.subscribe(() => {
      refreshTelemetryAndRuns()
    })

    return () => {
      cleanup()
      unsub()
    }
  }, [selectedSubject, refreshTelemetryAndRuns])

  const frictionSummary = useMemo(() => {
    if (!hasMounted) {
      return {
        totalSessions: 0,
        totalClicks: 0,
        rageClicks: 0,
        deadClicks: 0,
        excessiveScrolls: 0,
        quickBacks: 0,
        frictionIndex: 0,
      }
    }
    const subj = selectedSubject === "all" ? undefined : selectedSubject
    return getBehavioralTelemetrySummary(subj)
  }, [hasMounted, selectedSubject, recentEvents, actualRuns])

  const handleRunLiveAudit = () => {
    setIsAuditing(true)
    setTimeout(() => {
      const liveReport = computeLiveLighthouseReport()
      setReport(liveReport)
      refreshTelemetryAndRuns()
      setIsAuditing(false)
    }, 400)
  }

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null
    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % ANALYTICS_TABS.length
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + ANALYTICS_TABS.length) % ANALYTICS_TABS.length
    } else if (e.key === "Home") {
      nextIndex = 0
    } else if (e.key === "End") {
      nextIndex = ANALYTICS_TABS.length - 1
    }

    if (nextIndex !== null) {
      e.preventDefault()
      const nextTab = ANALYTICS_TABS[nextIndex]
      setActiveTab(nextTab.id)
      tabRefs.current[nextTab.id]?.focus()
    }
  }

  const overallMeta = getScoreStatusMeta(report.overallScore)
  const frictionMeta = getFrictionStatusMeta(frictionSummary.frictionIndex)
  const fcpMeta = getFcpBadgeMeta(report.liveMetrics.fcpMs)

  return (
    <div className="min-h-screen tex-surface text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 tex-surface-deep border-b-2 border-frame px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <Link
              href="/"
              className={cn(
                "ink-btn bg-card text-foreground hover:bg-secondary p-2 inline-flex items-center justify-center shrink-0",
                FOCUS_CLASS
              )}
              title="Return to Mastery Protocol home"
              aria-label="Return to home"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5 tracking-[0.14em] whitespace-nowrap">
                  LIVE OBSERVABILITY
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  MOLD V2 // 100% FUNCTIONAL RUM
                </span>
              </div>
              <h1 className="font-serif font-bold text-lg sm:text-xl lg:text-2xl leading-tight tracking-tight text-foreground mt-0.5 break-words">
                Microsoft Clarity &amp; Lighthouse Collective Analytics
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRunLiveAudit}
              disabled={isAuditing}
              aria-busy={isAuditing}
              className={cn(
                "ink-btn-primary inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] px-3 py-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap",
                FOCUS_CLASS
              )}
            >
              <RefreshCw
                className={cn("w-3.5 h-3.5 shrink-0", isAuditing && "motion-safe:animate-spin")}
                aria-hidden="true"
              />
              {isAuditing ? "PROBING DOM..." : "RE-RUN LIVE AUDIT"}
            </button>
            <Link
              href="/"
              className={cn(
                "ink-btn bg-card text-foreground hover:bg-secondary inline-flex items-center text-[11px] font-mono font-bold uppercase tracking-[0.12em] px-3 py-1.5 whitespace-nowrap",
                FOCUS_CLASS
              )}
            >
              EXIT
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1 space-y-6">
        {/* Top Functional KPI Metric Ribbon */}
        <section
          aria-label="Key observability metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* Card 1: Computed Lighthouse Health */}
          <div className="ink-frame-sm bg-card p-4 rounded-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 text-muted-foreground mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em]">
                  Live Lighthouse Score
                </span>
                <Gauge className={cn("w-4 h-4 shrink-0", overallMeta.textClass)} aria-hidden="true" />
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className={cn("text-3xl font-extrabold font-mono tabular-nums", overallMeta.textClass)}>
                  {report.overallScore}
                </span>
                <span className="text-xs font-mono tabular-nums text-muted-foreground">/ 100</span>
                <span
                  className={cn(
                    "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                    overallMeta.badgeClass
                  )}
                >
                  <overallMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {overallMeta.label}
                </span>
              </div>
              <p className="text-[11px] font-sans text-muted-foreground mt-1.5 tabular-nums break-words">
                Perf {report.categories.performance.score} · A11y {report.categories.accessibility.score} · BP {report.categories["best-practices"].score} · SEO {report.categories.seo.score}
              </p>
            </div>
            <div
              role="progressbar"
              aria-valuenow={report.overallScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Overall live Lighthouse score: ${report.overallScore} out of 100`}
              className="w-full bg-surface-deep border border-frame h-2 rounded-sm mt-3 overflow-hidden"
            >
              <div
                className={cn("h-full", overallMeta.barClass)}
                style={{ width: `${Math.max(0, Math.min(100, report.overallScore))}%` }}
              />
            </div>
          </div>

          {/* Card 2: Functional Friction Index */}
          <div className="ink-frame-sm bg-card p-4 rounded-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 text-muted-foreground mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em]">
                  Behavioral Friction Index
                </span>
                <Flame className={cn("w-4 h-4 shrink-0", frictionMeta.textClass)} aria-hidden="true" />
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className={cn("text-3xl font-extrabold font-mono tabular-nums", frictionMeta.textClass)}>
                  {frictionSummary.frictionIndex}%
                </span>
                <span
                  className={cn(
                    "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                    frictionMeta.badgeClass
                  )}
                >
                  <frictionMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {frictionMeta.label}
                </span>
              </div>
              <p className="text-[11px] font-sans text-muted-foreground mt-1.5 tabular-nums break-words">
                {frictionSummary.rageClicks} rage clicks · {frictionSummary.deadClicks} dead clicks
              </p>
            </div>
            <div
              role="progressbar"
              aria-valuenow={frictionSummary.frictionIndex}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Behavioral friction index: ${frictionSummary.frictionIndex} percent`}
              className="w-full bg-surface-deep border border-frame h-2 rounded-sm mt-3 overflow-hidden"
            >
              <div
                className={cn("h-full", frictionMeta.barClass)}
                style={{ width: `${Math.max(4, Math.min(100, frictionSummary.frictionIndex))}%` }}
              />
            </div>
          </div>

          {/* Card 3: Measured Core Web Vitals */}
          <div className="ink-frame-sm bg-card p-4 rounded-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 text-muted-foreground mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em]">
                  Measured Web Vitals
                </span>
                <Zap className={cn("w-4 h-4 shrink-0", fcpMeta.textClass)} aria-hidden="true" />
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                  FCP {(report.liveMetrics.fcpMs / 1000).toFixed(2)}s
                </span>
                <span
                  className={cn(
                    "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                    fcpMeta.badgeClass
                  )}
                >
                  <fcpMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {fcpMeta.label}
                </span>
              </div>
              <p className="text-[11px] font-mono tabular-nums text-muted-foreground mt-1.5 break-words">
                TTFB {report.liveMetrics.ttfbMs}ms · DOM {report.liveMetrics.domContentLoadedMs}ms · Load {report.liveMetrics.loadEventMs}ms
              </p>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              <span
                className={cn("h-2 w-2 rounded-full shrink-0 motion-safe:animate-pulse", fcpMeta.dotClass)}
                aria-hidden="true"
              />
              <span className="text-[10px] font-mono text-muted-foreground">
                Measured from Navigation Timing API
              </span>
            </div>
          </div>

          {/* Card 4: Actual User Sessions */}
          <div className="ink-frame-sm bg-card p-4 rounded-sm flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 text-muted-foreground mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em]">
                  Completed Sessions
                </span>
                <Activity className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                  {frictionSummary.totalSessions} {frictionSummary.totalSessions === 1 ? "Run" : "Runs"}
                </span>
                <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                  {frictionSummary.totalClicks} {frictionSummary.totalClicks === 1 ? "Click" : "Clicks"}
                </span>
              </div>
              <p className="text-[11px] font-sans text-muted-foreground mt-1.5">
                Recorded across localStorage and live event collector
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.08em] text-muted-foreground mt-3">
              <span>Zero Mock Data</span>
              <span>100% Real Logs</span>
            </div>
          </div>
        </section>

        {/* Navigation Tabs and Scope Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-frame pb-4">
          <div
            role="tablist"
            aria-label="Analytics lab sections"
            className="flex flex-wrap items-center gap-1.5 bg-surface-deep border-2 border-frame p-1.5 rounded-sm"
          >
            {ANALYTICS_TABS.map((tab, index) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el
                  }}
                  type="button"
                  role="tab"
                  id={`analytics-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={`analytics-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={cn(
                    "px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] rounded-sm border-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer tabular-nums whitespace-nowrap",
                    isActive
                      ? "bg-primary text-primary-foreground border-frame"
                      : "bg-card text-foreground border-transparent hover:border-frame hover:bg-secondary",
                    FOCUS_CLASS
                  )}
                >
                  {tab.isStream && <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  {tab.isStream ? `${tab.label} (${recentEvents.length})` : tab.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            <label
              htmlFor="analytics-subject-filter"
              className="text-xs font-mono font-bold uppercase tracking-[0.1em] text-muted-foreground whitespace-nowrap"
            >
              Active Filter:
            </label>
            <select
              id="analytics-subject-filter"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className={cn("ink-input text-xs font-mono font-bold px-3 py-1.5 max-w-full", FOCUS_CLASS)}
            >
              <option value="all">All Subjects (Combined)</option>
              {subjectOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TAB 1: FUNCTIONAL BEHAVIORAL TELEMETRY */}
        {activeTab === "clarity" && (
          <div
            role="tabpanel"
            id="analytics-panel-clarity"
            aria-labelledby="analytics-tab-clarity"
            tabIndex={0}
            className={cn("space-y-6 animate-fade-in", FOCUS_CLASS)}
          >
            {/* Real Educational Context Banner */}
            <div className="ink-frame-sm tex-surface-deep border-l-4 border-l-primary p-4 rounded-sm space-y-1.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground">
                <Sparkles className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                <span>HCI CS 310 · Real-User Monitoring &amp; Automated Friction Pattern Detection</span>
              </div>
              <p className="text-xs font-sans text-muted-foreground max-w-4xl leading-relaxed">
                Every statistic below is computed directly from actual client DOM event listeners attached to the browser.
                When students interact with questions or flashcards, the passive detector analyzes coordinate clicks,
                latency dwells, and scroll velocities to flag ergonomic issues without manual surveys.
              </p>
            </div>

            {/* Friction Indicator Metric Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Rage Clicks */}
              <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-status-danger font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
                    <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                    RAGE CLICKS
                  </span>
                  <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                    Count: {frictionSummary.rageClicks}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                  {frictionSummary.rageClicks}
                </div>
                <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                  Triggers when a user clicks the same element &ge; 3 times in 600ms. Identifies latency or missing submission feedback.
                </p>
              </div>

              {/* Dead Clicks */}
              <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-status-warning font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
                    <MousePointerClick className="w-4 h-4 shrink-0" aria-hidden="true" />
                    DEAD CLICKS
                  </span>
                  <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                    Count: {frictionSummary.deadClicks}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                  {frictionSummary.deadClicks}
                </div>
                <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                  Clicks on non-interactive elements with no click handlers. Detects Norman’s false affordances in UI cards.
                </p>
              </div>

              {/* Excessive Scrolling */}
              <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-status-info font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                    EXCESSIVE SCROLL
                  </span>
                  <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                    Count: {frictionSummary.excessiveScrolls}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                  {frictionSummary.excessiveScrolls}
                </div>
                <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                  Scroll velocity spikes &gt; 1,500 px/s. Indicates students hunting for buried or unformatted notes.
                </p>
              </div>

              {/* Quick Backs */}
              <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-cat-2 font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    QUICK BACKS
                  </span>
                  <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                    Count: {frictionSummary.quickBacks}
                  </span>
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                  {frictionSummary.quickBacks}
                </div>
                <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                  Immediate navigation retreats within 2s of landing. Measures high perceived cognitive difficulty.
                </p>
              </div>
            </div>

            {/* Live Interactive Friction Test Ground */}
            <div className="ink-frame bg-card p-5 rounded-sm space-y-4">
              <div className="border-b-2 border-frame pb-3">
                <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                  Live Friction Verification Sandbox
                </h2>
                <p className="text-xs font-sans text-muted-foreground mt-0.5 leading-relaxed">
                  Test the actual event detection logic right now. Interacting with these elements triggers the real passive listeners.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Test Area 1: Dead Click Target */}
                <div className="border-2 border-frame bg-surface-deep p-4 rounded-sm space-y-2.5 min-w-0">
                  <span className="ink-stamp bg-status-warning text-status-warning-foreground text-[10px] px-2 py-0.5 inline-flex items-center gap-1">
                    <MousePointerClick className="w-3 h-3 shrink-0" aria-hidden="true" />
                    TEST 1: UNCLICKABLE ELEMENT (DEAD CLICK)
                  </span>
                  <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                    Click the text container below. Because it is a static non-interactive element, the listener will register a real dead click.
                  </p>
                  <div className="p-3 border-2 border-dashed border-frame bg-card text-center select-none cursor-default text-foreground font-mono text-xs hover:border-status-warning rounded-sm transition-colors">
                    [ Static Decorative Container — Click Me ]
                  </div>
                </div>

                {/* Test Area 2: Rapid Clicking Target */}
                <div className="border-2 border-frame bg-surface-deep p-4 rounded-sm space-y-2.5 min-w-0">
                  <span className="ink-stamp bg-status-danger text-status-danger-foreground text-[10px] px-2 py-0.5 inline-flex items-center gap-1">
                    <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                    TEST 2: RAPID TAPPING (RAGE CLICK)
                  </span>
                  <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                    Tap the button below 3 or more times rapidly within 600ms to trigger a real rage click event.
                  </p>
                  <button
                    type="button"
                    className={cn(
                      "ink-btn w-full py-2.5 px-4 bg-status-danger text-status-danger-foreground font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer",
                      FOCUS_CLASS
                    )}
                  >
                    Tap Rapidly (Rage Click Trigger)
                  </button>
                </div>
              </div>
            </div>

            {/* Actual Recorded Quiz Runs History */}
            <div className="ink-frame bg-card rounded-sm min-w-0">
              <div className="p-4 border-b-2 border-frame tex-surface-deep flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <History className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                  <h2 className="font-serif text-lg font-bold text-foreground break-words">
                    Real User Run History{" "}
                    <span className="font-mono text-xs font-bold text-muted-foreground tabular-nums">
                      ({actualRuns.length} {actualRuns.length === 1 ? "Session" : "Sessions"} In Storage)
                    </span>
                  </h2>
                </div>
                <Link
                  href="/"
                  className={cn(
                    "ink-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] whitespace-nowrap",
                    FOCUS_CLASS
                  )}
                >
                  <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
                  START NEW QUIZ
                </Link>
              </div>

              {actualRuns.length === 0 ? (
                <div role="status" aria-live="polite" className="p-8 text-center space-y-3">
                  <p className="text-xs text-muted-foreground font-sans">
                    No completed quiz runs recorded for this subject filter yet.
                  </p>
                  <Link
                    href="/"
                    className={cn(
                      "ink-btn-primary inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-[0.12em] px-4 py-2",
                      FOCUS_CLASS
                    )}
                  >
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    LAUNCH A PRACTICE RUN
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left border-collapse text-xs font-mono">
                    <thead className="bg-surface-deep text-foreground border-b-2 border-frame uppercase text-[10px] tracking-[0.12em]">
                      <tr>
                        <th className="p-3">Mode</th>
                        <th className="p-3">Grade</th>
                        <th className="p-3">Accuracy</th>
                        <th className="p-3">Score</th>
                        <th className="p-3">Time Taken</th>
                        <th className="p-3">Streak</th>
                        <th className="p-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {actualRuns.slice(0, 10).map((run) => (
                        <tr key={run.id} className="hover:bg-secondary transition-colors">
                          <td className="p-3 font-bold text-foreground uppercase whitespace-nowrap">
                            {modeLabel(run.mode)}
                          </td>
                          <td className="p-3">
                            <span
                              className={cn(
                                "ink-stamp bg-card border-frame px-2 py-0.5 text-[10px] inline-block tabular-nums",
                                gradeColor(run.grade)
                              )}
                            >
                              {run.grade}
                            </span>
                          </td>
                          <td className={cn("p-3 font-bold tabular-nums", getRunAccuracyColor(run.score))}>
                            {run.score}%
                          </td>
                          <td className="p-3 text-muted-foreground tabular-nums whitespace-nowrap">
                            {run.correctAnswers} / {run.totalQuestions}
                          </td>
                          <td className="p-3 text-muted-foreground tabular-nums whitespace-nowrap">
                            {run.timeTaken > 0 ? `${run.timeTaken}s` : "Untimed"}
                          </td>
                          <td className="p-3 text-foreground font-bold tabular-nums">
                            {run.streak}
                          </td>
                          <td className="p-3 text-muted-foreground text-[11px] tabular-nums whitespace-nowrap">
                            {new Date(run.date).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: FUNCTIONAL GOOGLE LIGHTHOUSE AUDIT */}
        {activeTab === "lighthouse" && (
          <div
            role="tabpanel"
            id="analytics-panel-lighthouse"
            aria-labelledby="analytics-tab-lighthouse"
            tabIndex={0}
            className={cn("space-y-6 animate-fade-in", FOCUS_CLASS)}
          >
            {/* 4 Computed Categories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.values(report.categories).map((cat) => {
                const catMeta = getScoreStatusMeta(cat.score)
                return (
                  <div key={cat.id} className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground">
                        {cat.title}
                      </span>
                      <span
                        className={cn(
                          "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                          catMeta.badgeClass
                        )}
                      >
                        <catMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {catMeta.label}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className={cn("text-3xl font-extrabold font-mono tabular-nums", catMeta.textClass)}>
                        {cat.score}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-muted-foreground">/ 100</span>
                    </div>
                    <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Core Web Vitals Deep-Dive Table */}
            <div className="ink-frame bg-card rounded-sm min-w-0">
              <div className="p-4 border-b-2 border-frame tex-surface-deep flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
                    <Zap className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                    Measured Core Web Vitals (Real Browser Navigation Timing)
                  </h2>
                  <p className="text-xs font-sans text-muted-foreground mt-0.5 leading-relaxed">
                    Dynamically probed using window.performance for the current loaded webpage session.
                  </p>
                </div>
                <span className="ink-stamp bg-status-success text-status-success-foreground text-[10px] px-2 py-0.5 inline-flex items-center gap-1 whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  STATUS: 100% LIVE PROBED
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left border-collapse text-xs font-mono">
                  <thead className="bg-surface-deep text-foreground border-b-2 border-frame uppercase text-[10px] tracking-[0.12em]">
                    <tr>
                      <th className="p-3">Metric</th>
                      <th className="p-3">Measured Value</th>
                      <th className="p-3">Google P75 Target</th>
                      <th className="p-3">Health Status</th>
                      <th className="p-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {report.coreWebVitals.map((metric) => {
                      const cwvMeta = getCwvStatusMeta(metric.status)
                      return (
                        <tr key={metric.id} className="hover:bg-secondary transition-colors">
                          <td className="p-3 font-bold text-foreground">
                            {metric.name} ({metric.abbr})
                          </td>
                          <td className={cn("p-3 font-bold tabular-nums text-sm whitespace-nowrap", cwvMeta.textClass)}>
                            {metric.value}
                          </td>
                          <td className="p-3 text-muted-foreground tabular-nums whitespace-nowrap">
                            {metric.target}
                          </td>
                          <td className="p-3">
                            <span
                              className={cn(
                                "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                                cwvMeta.badgeClass
                              )}
                            >
                              <cwvMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                              {cwvMeta.label}
                            </span>
                          </td>
                          <td className="p-3 font-sans text-muted-foreground text-[11px] max-w-md leading-relaxed">
                            {metric.description}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Client Navigation Timing Bar */}
            <div className="ink-frame-sm bg-card rounded-sm p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-frame pb-2">
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-status-info shrink-0" aria-hidden="true" />
                  Navigation Timing API Performance Readouts
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                  Network: {report.liveMetrics.networkType}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
                <div className="border-2 border-frame bg-surface-deep p-3 rounded-sm min-w-0">
                  <span className="text-muted-foreground text-[10px] uppercase tracking-[0.08em] block">
                    Time to First Byte (TTFB)
                  </span>
                  <span className="text-foreground font-bold text-sm tabular-nums">
                    {report.liveMetrics.ttfbMs} ms
                  </span>
                </div>
                <div className="border-2 border-frame bg-surface-deep p-3 rounded-sm min-w-0">
                  <span className="text-muted-foreground text-[10px] uppercase tracking-[0.08em] block">
                    First Contentful Paint (FCP)
                  </span>
                  <span className={cn("font-bold text-sm tabular-nums", fcpMeta.textClass)}>
                    {report.liveMetrics.fcpMs} ms
                  </span>
                </div>
                <div className="border-2 border-frame bg-surface-deep p-3 rounded-sm min-w-0">
                  <span className="text-muted-foreground text-[10px] uppercase tracking-[0.08em] block">
                    DOM Content Loaded
                  </span>
                  <span className="text-foreground font-bold text-sm tabular-nums">
                    {report.liveMetrics.domContentLoadedMs} ms
                  </span>
                </div>
                <div className="border-2 border-frame bg-surface-deep p-3 rounded-sm min-w-0">
                  <span className="text-muted-foreground text-[10px] uppercase tracking-[0.08em] block">
                    Load Event Duration
                  </span>
                  <span className="text-foreground font-bold text-sm tabular-nums">
                    {report.liveMetrics.loadEventMs} ms
                  </span>
                </div>
              </div>
            </div>

            {/* Diagnostic Audits List */}
            <div className="ink-frame bg-card rounded-sm min-w-0">
              <div className="p-4 border-b-2 border-frame tex-surface-deep">
                <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                  Live DOM &amp; Codebase Verification Checklist
                </h2>
              </div>
              <div className="divide-y divide-border">
                {report.audits.map((item) => {
                  const auditMeta = getAuditStatusMeta(item.status)
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 flex items-start gap-3 hover:bg-secondary transition-colors"
                    >
                      <auditMeta.Icon
                        className={cn("w-4 h-4 shrink-0 mt-0.5", auditMeta.iconClass)}
                        aria-hidden="true"
                      />
                      <div className="space-y-1 flex-1 min-w-0 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-foreground break-words">
                            {item.title}
                          </span>
                          <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 whitespace-nowrap">
                            {item.category}
                          </span>
                          <span
                            className={cn(
                              "ink-stamp text-[10px] px-1.5 py-0.5 whitespace-nowrap",
                              auditMeta.savingsClass
                            )}
                          >
                            {auditMeta.label}
                          </span>
                          {item.savings && (
                            <span
                              className={cn(
                                "ink-stamp text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap",
                                auditMeta.savingsClass
                              )}
                            >
                              {item.savings}
                            </span>
                          )}
                        </div>
                        <p className="font-sans text-muted-foreground text-[11px] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REAL-TIME EVENT STREAM */}
        {activeTab === "stream" && (
          <div
            role="tabpanel"
            id="analytics-panel-stream"
            aria-labelledby="analytics-tab-stream"
            tabIndex={0}
            className={cn("ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-3 font-mono text-xs animate-fade-in", FOCUS_CLASS)}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-frame pb-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <Terminal className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold text-foreground">
                  Live Telemetry Ingestion Sink
                </h2>
                <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                  {recentEvents.length} Captured Events
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  telemetryCollector.clear(selectedSubject === "all" ? undefined : selectedSubject)
                  setRecentEvents([])
                }}
                className={cn(
                  "ink-btn bg-surface-deep text-foreground hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-[0.12em] px-2.5 py-1 cursor-pointer whitespace-nowrap",
                  FOCUS_CLASS
                )}
              >
                CLEAR SINK
              </button>
            </div>

            {recentEvents.length === 0 ? (
              <div
                role="status"
                aria-live="polite"
                className="text-center py-12 font-sans text-muted-foreground text-xs"
              >
                No events currently in memory. Answer quiz questions or click elements on the page to watch real telemetry stream.
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {recentEvents.map((ev, i) => {
                  const eventMeta = getEventTypeMeta(ev.type)
                  return (
                    <div
                      key={ev.id || i}
                      className="p-2.5 border-2 border-frame bg-surface-deep rounded-sm flex flex-wrap items-center justify-between gap-2 text-[11px] hover:bg-secondary transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                        <span className="text-muted-foreground text-[10px] tabular-nums whitespace-nowrap">
                          {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : "—"}
                        </span>
                        <span
                          className={cn(
                            "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                            eventMeta.badgeClass
                          )}
                        >
                          <eventMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {ev.type.replaceAll("_", " ")}
                        </span>
                        <span className="text-foreground font-sans text-xs break-words min-w-0">
                          {ev.category} · {ev.subjectId || "global"}
                        </span>
                      </div>

                      <span className="text-muted-foreground text-[10px] shrink-0 font-mono tabular-nums whitespace-nowrap">
                        ID: {ev.id.slice(-8)}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PEDAGOGICAL EFFECTIVENESS & A/B STUDY */}
        {activeTab === "pedagogical" && (
          <PedagogicalStudyPanel selectedSubject={selectedSubject} />
        )}
      </main>
    </div>
  )
}
