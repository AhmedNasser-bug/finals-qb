"use client"

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react"

import {
  computeLiveLighthouseReport,
  getInitialLighthouseReport,
  type LighthouseAuditReport,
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
import { formatLabel, type RunRecord } from "@/lib/mold-types"
import { PedagogicalStudyPanel } from "@/components/mold/analytics/pedagogical-study-panel"
import {
  ANALYTICS_TABS,
  ChartsPanel,
  DashboardHeader,
  DashboardTabs,
  LighthousePanel,
  OverviewKpis,
  RetentionPanel,
  type ActiveTab,
} from "./dashboard"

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

  const handleClearSink = () => {
    telemetryCollector.clear(selectedSubject === "all" ? undefined : selectedSubject)
    setRecentEvents([])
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

  return (
    <div className="min-h-screen tex-surface text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Top Banner Navigation */}
      <DashboardHeader isAuditing={isAuditing} onRunLiveAudit={handleRunLiveAudit} />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1 space-y-6">
        {/* Top Functional KPI Metric Ribbon */}
        <OverviewKpis report={report} frictionSummary={frictionSummary} />

        {/* Navigation Tabs and Scope Filter */}
        <DashboardTabs
          activeTab={activeTab}
          recentEventsCount={recentEvents.length}
          selectedSubject={selectedSubject}
          subjectOptions={subjectOptions}
          tabRefs={tabRefs}
          onSelectTab={setActiveTab}
          onTabKeyDown={handleTabKeyDown}
          onSelectSubject={setSelectedSubject}
        />

        {/* TAB 1: FUNCTIONAL BEHAVIORAL TELEMETRY */}
        {activeTab === "clarity" && (
          <RetentionPanel frictionSummary={frictionSummary} actualRuns={actualRuns} />
        )}

        {/* TAB 2: FUNCTIONAL GOOGLE LIGHTHOUSE AUDIT */}
        {activeTab === "lighthouse" && <LighthousePanel report={report} />}

        {/* TAB 3: REAL-TIME EVENT STREAM */}
        {activeTab === "stream" && (
          <ChartsPanel recentEvents={recentEvents} onClearSink={handleClearSink} />
        )}

        {/* TAB 4: PEDAGOGICAL EFFECTIVENESS & A/B STUDY */}
        {activeTab === "pedagogical" && (
          <PedagogicalStudyPanel selectedSubject={selectedSubject} />
        )}
      </main>
    </div>
  )
}
