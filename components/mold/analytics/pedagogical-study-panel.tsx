"use client"

import React, { useState, useEffect, useCallback, useMemo } from "react"
import {
  Check,
  Copy,
  Database,
  Download,
  FlaskConical,
  RefreshCw,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { loadLocalStudyEvents } from "@/lib/study/study-client"
import {
  computePedagogicalSummary,
  deduplicateStudyEvents,
  formatStudyCsv,
  formatStudyDurationSec,
  formatStudyLatexTable,
  type PedagogicalStudySummary,
} from "@/lib/study/pedagogical-metrics"
import type { StudyEvent, StudyStorageBackend } from "@/lib/study/study-types"
import { formatLabel } from "@/lib/mold-types"
import { AchievementEffectivenessCard } from "@/components/mold/analytics/achievement-effectiveness-card"
import { CognitiveFeedbackCard } from "@/components/mold/analytics/cognitive-feedback-card"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface PedagogicalStudyPanelProps {
  selectedSubject: string
}

interface SummaryApiResponse {
  summary: PedagogicalStudySummary
  backend: StudyStorageBackend
  durable: boolean
  backendLabel: string
  events?: StudyEvent[]
}

function fmtMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "—"
  return `${(ms / 1000).toFixed(1)}s`
}

function fmtGain(g: number | null): string {
  if (g === null || !Number.isFinite(g)) return "—"
  return g.toFixed(3)
}

function fmtPct(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return "—"
  return `${val}%`
}

export function PedagogicalStudyPanel({ selectedSubject }: PedagogicalStudyPanelProps) {
  const [serverEvents, setServerEvents] = useState<StudyEvent[]>([])
  const [localEvents, setLocalEvents] = useState<StudyEvent[]>([])
  const [backendLabel, setBackendLabel] = useState("LOCAL BUFFER — READY FOR POSTGRES")
  const [durable, setDurable] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [copiedTex, setCopiedTex] = useState(false)
  const [showEnvHint, setShowEnvHint] = useState(false)

  const loadStudyData = useCallback(async () => {
    setLoading(true)
    setFetchError(null)
    setLocalEvents(loadLocalStudyEvents())
    try {
      const qs = new URLSearchParams({ includeEvents: "1" })
      if (selectedSubject && selectedSubject !== "all") {
        qs.set("subjectId", selectedSubject)
      }
      const res = await fetch(`/api/study/summary?${qs.toString()}`, { cache: "no-store" })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as SummaryApiResponse
      setBackendLabel(data.backendLabel || data.backend.toUpperCase())
      setDurable(Boolean(data.durable))
      setServerEvents(Array.isArray(data.events) ? data.events : [])
    } catch {
      setFetchError("Server summary unavailable — showing local browser study buffer.")
      setBackendLabel("LOCAL BUFFER (OFFLINE)")
      setDurable(false)
    } finally {
      setLoading(false)
    }
  }, [selectedSubject])

  useEffect(() => {
    void loadStudyData()
  }, [loadStudyData])

  const mergedEvents = useMemo(
    () => deduplicateStudyEvents([...serverEvents, ...localEvents]),
    [serverEvents, localEvents]
  )

  const summary = useMemo(
    () => computePedagogicalSummary(mergedEvents, { subjectId: selectedSubject }),
    [mergedEvents, selectedSubject]
  )

  const handleCopyLatex = async () => {
    const tex = formatStudyLatexTable(summary)
    try {
      await navigator.clipboard.writeText(tex)
      setCopiedTex(true)
      window.setTimeout(() => setCopiedTex(false), 2200)
    } catch {
      // Fallback copy
      const ta = document.createElement("textarea")
      ta.value = tex
      ta.setAttribute("readonly", "")
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
      setCopiedTex(true)
      window.setTimeout(() => setCopiedTex(false), 2200)
    }
  }

  const handleDownloadCsv = () => {
    const csv = formatStudyCsv(mergedEvents)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `finalist-ab-study-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const A = summary.cohorts.A
  const B = summary.cohorts.B

  const comparisonRows = [
    { label: "Participants (n)", a: String(A.participants), b: String(B.participants) },
    { label: "Completed Runs", a: String(A.completedRuns), b: String(B.completedRuns) },
    { label: "Learners Making Progress", a: `${A.progressCount} (${A.progressRatePct}%)`, b: `${B.progressCount} (${B.progressRatePct}%)` },
    { label: "Median Time to First Drill", a: fmtMs(A.medianTimeToFirstDrillMs), b: fmtMs(B.medianTimeToFirstDrillMs) },
    { label: "Subject Forge Completion", a: fmtPct(A.subjectCreateCompletionRatePct), b: fmtPct(B.subjectCreateCompletionRatePct) },
    { label: "Median Subject Create Time", a: fmtMs(A.medianSubjectCreateMs), b: fmtMs(B.medianSubjectCreateMs) },
    { label: "Mean Baseline Score", a: fmtPct(A.meanBaselineScorePct), b: fmtPct(B.meanBaselineScorePct) },
    { label: "Mean Latest Score", a: fmtPct(A.meanLatestScorePct), b: fmtPct(B.meanLatestScorePct) },
    { label: "Mean Hake Gain ⟨g⟩", a: fmtGain(A.meanHakeGain), b: fmtGain(B.meanHakeGain) },
    { label: "Median Time to Mastery (≥80%)", a: formatStudyDurationSec(A.medianTimeToMasterySec), b: formatStudyDurationSec(B.medianTimeToMasterySec) },
    { label: "Record Mastery Time (≥80%)", a: formatStudyDurationSec(A.recordMasterySec), b: formatStudyDurationSec(B.recordMasterySec) },
    { label: "Milestones / Learner", a: A.milestonesUnlockedPerUser.toFixed(2), b: B.milestonesUnlockedPerUser.toFixed(2) },
    { label: "UX Friction / 100 Sessions", a: String(A.frictionEventsPer100Sessions), b: String(B.frictionEventsPer100Sessions) },
  ]

  return (
    <div
      role="tabpanel"
      id="analytics-panel-pedagogical"
      aria-labelledby="analytics-tab-pedagogical"
      tabIndex={0}
      className={cn("space-y-6 animate-fade-in", FOCUS_CLASS)}
    >
      {/* Storage Status & Research Exports Header */}
      <div className="ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-frame pb-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <FlaskConical className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
              <h2 className="font-serif text-lg sm:text-xl font-bold text-foreground">
                Pedagogical Effectiveness &amp; Public A/B Study
              </h2>
              <span
                className={cn(
                  "ink-stamp text-[10px] px-2 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                  durable
                    ? "bg-status-success text-status-success-foreground border-frame"
                    : "bg-primary text-primary-foreground border-frame"
                )}
              >
                <Database className="w-3 h-3 shrink-0" aria-hidden="true" />
                {backendLabel}
              </span>
            </div>
            <p className="text-xs font-sans text-muted-foreground">
              Zero-PII study telemetry comparing <strong>Control A (Classic 7-Mode Grid)</strong> vs.{" "}
              <strong>Treatment B (Fancy Pants Guided Roadmap)</strong>. No names, emails, or answer text stored.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadStudyData()}
              disabled={loading}
              aria-busy={loading}
              className={cn(
                "ink-btn bg-surface-deep text-foreground hover:bg-secondary text-[11px] font-mono font-bold uppercase tracking-[0.1em] px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60",
                FOCUS_CLASS
              )}
            >
              <RefreshCw className={cn("w-3.5 h-3.5 shrink-0", loading && "motion-safe:animate-spin")} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleCopyLatex}
              className={cn(
                "ink-btn-gold text-[11px] font-mono font-bold uppercase tracking-[0.1em] px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer",
                FOCUS_CLASS
              )}
            >
              {copiedTex ? <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              {copiedTex ? "Copied LaTeX" : "Copy IEEE LaTeX"}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className={cn(
                "ink-btn bg-card text-foreground hover:bg-secondary text-[11px] font-mono font-bold uppercase tracking-[0.1em] px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer",
                FOCUS_CLASS
              )}
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              CSV ({mergedEvents.length})
            </button>
          </div>
        </div>

        {fetchError && (
          <p role="status" aria-live="polite" className="text-xs font-mono text-status-warning">
            {fetchError}
          </p>
        )}

        {!durable && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowEnvHint((prev) => !prev)}
              aria-expanded={showEnvHint}
              className={cn(
                "text-xs font-mono font-bold underline underline-offset-4 text-foreground cursor-pointer",
                FOCUS_CLASS
              )}
            >
              {showEnvHint ? "Hide" : "Show"} 1-step Vercel Postgres / Turso scaling setup
            </button>
            {showEnvHint && (
              <div className="bg-surface-deep border-2 border-frame rounded-sm p-3 text-xs font-mono text-foreground space-y-1.5">
                <p>
                  To make analytics durable across serverless regions, connect any one provider in Vercel Env:
                </p>
                <p className="text-muted-foreground">
                  • <strong>Neon Serverless Postgres (Optimal on Vercel):</strong> link Neon or set <code>DATABASE_URL</code> / <code>POSTGRES_URL</code> (auto-creates &amp; migrates <code>finalist_study_events</code>)
                </p>
                <p className="text-muted-foreground">
                  • <strong>Supabase Postgres (Supported):</strong> set <code>SUPABASE_DB_URL</code> or <code>POSTGRES_URL</code> (pooler URL recommended)
                </p>
                <p className="text-muted-foreground">
                  • <strong>Turso HTTP:</strong> set <code>TURSO_DATABASE_URL</code> + <code>TURSO_AUTH_TOKEN</code>
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4 Headline Pedagogical KPI Cards */}
      <section aria-label="Headline study metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ink-frame-sm bg-card rounded-sm p-4 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-muted-foreground">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.1em]">Learners Progressed</span>
            <Users className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono tabular-nums text-foreground">
              {summary.participantsWithProgress}
            </span>
            <span className="text-xs font-mono tabular-nums text-muted-foreground">
              / {summary.totalParticipants} ({summary.progressRatePct}%)
            </span>
          </div>
          <p className="text-[11px] font-sans text-muted-foreground">
            Improved score, unlocked a milestone, or hit ≥80%.
          </p>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-4 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-muted-foreground">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.1em]">Record Mastery Time</span>
            <Timer className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
          </div>
          <div className="text-3xl font-extrabold font-mono tabular-nums text-foreground">
            {formatStudyDurationSec(summary.recordMasterySec)}
          </div>
          <p className="text-[11px] font-sans text-muted-foreground">
            Fastest path from first open to ≥80% mastery.
          </p>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-4 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-muted-foreground">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.1em]">Hake Gain ⟨g⟩</span>
            <TrendingUp className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums text-foreground">
            A {fmtGain(A.meanHakeGain)} · B {fmtGain(B.meanHakeGain)}
          </div>
          <p className="text-[11px] font-mono tabular-nums text-muted-foreground">
            Delta (B−A): {summary.deltas.hakeGainDelta === null ? "—" : summary.deltas.hakeGainDelta.toFixed(3)} · d:{" "}
            {summary.deltas.cohensD === null ? "—" : summary.deltas.cohensD.toFixed(3)}
          </p>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-4 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-muted-foreground">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.1em]">Time to First Drill</span>
            <Timer className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums text-foreground">
            A {fmtMs(A.medianTimeToFirstDrillMs)} · B {fmtMs(B.medianTimeToFirstDrillMs)}
          </div>
          <p className="text-[11px] font-mono tabular-nums text-muted-foreground">
            Delta: {summary.deltas.timeToFirstDrillDeltaPct === null ? "—" : `${summary.deltas.timeToFirstDrillDeltaPct > 0 ? "+" : ""}${summary.deltas.timeToFirstDrillDeltaPct}%`}
          </p>
        </div>
      </section>

      <CognitiveFeedbackCard
        cognitive={summary.cognitive}
        feedback={summary.feedback}
      />

      <AchievementEffectivenessCard metrics={summary.achievements} />

      {/* Cohort Comparison Table */}
      <div className="ink-frame bg-card rounded-sm overflow-hidden">
        <div className="px-4 py-3 bg-surface-deep border-b-2 border-frame flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-base font-bold text-foreground">
            A/B Cohort Breakdown (Control A vs. Roadmap B)
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground tabular-nums">
            {summary.totalEvents} Deduplicated Events
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b-2 border-frame bg-surface-deep/60">
                <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em] text-foreground">Metric</th>
                <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em] text-foreground">Control (A)</th>
                <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em] text-foreground">Roadmap (B)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-frame/25 tabular-nums">
              {comparisonRows.map((row) => (
                <tr key={row.label} className="hover:bg-surface-deep/50 transition-colors">
                  <td className="py-2.5 px-4 font-sans font-medium text-foreground">{row.label}</td>
                  <td className="py-2.5 px-4 text-muted-foreground">{row.a}</td>
                  <td className="py-2.5 px-4 font-bold text-foreground">{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Mastery Times by Subject */}
      <div className="ink-frame bg-card rounded-sm overflow-hidden">
        <div className="px-4 py-3 bg-surface-deep border-b-2 border-frame flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-base font-bold text-foreground">
            Record Mastery Benchmarks by Subject
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            Share links: <code>?ab=A</code> or <code>?ab=B</code>
          </span>
        </div>
        {summary.subjectRecords.length === 0 ? (
          <div role="status" aria-live="polite" className="p-8 text-center text-xs font-sans text-muted-foreground">
            No study events recorded yet. Open any subject with <code>?ab=B</code> or <code>?ab=A</code> and start a drill to populate live benchmarks.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b-2 border-frame bg-surface-deep/60">
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Subject</th>
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Participants</th>
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Progressed</th>
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Runs</th>
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Record Time</th>
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Median Time</th>
                  <th className="py-2.5 px-4 font-bold uppercase tracking-[0.08em]">Mean ⟨g⟩</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-frame/25 tabular-nums">
                {summary.subjectRecords.map((row) => (
                  <tr key={row.subjectId} className="hover:bg-surface-deep/50 transition-colors">
                    <td className="py-2.5 px-4 font-sans font-semibold text-foreground">{formatLabel(row.subjectId)}</td>
                    <td className="py-2.5 px-4">{row.participants}</td>
                    <td className="py-2.5 px-4 text-status-success font-bold">{row.learnersProgressed}</td>
                    <td className="py-2.5 px-4">{row.completedRuns}</td>
                    <td className="py-2.5 px-4 font-bold text-foreground">{formatStudyDurationSec(row.recordMasterySec)}</td>
                    <td className="py-2.5 px-4 text-muted-foreground">{formatStudyDurationSec(row.medianTimeToMasterySec)}</td>
                    <td className="py-2.5 px-4">{fmtGain(row.meanHakeGain)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
