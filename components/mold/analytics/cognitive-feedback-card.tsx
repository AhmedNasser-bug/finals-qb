"use client"

import React from "react"
import { Activity, MessageSquareText } from "lucide-react"
import type {
  CognitiveTelemetrySummary,
  StudyFeedbackSummary,
} from "@/lib/study/pedagogical-metrics"
import { formatLabel } from "@/lib/mold-types"

const DOWNFALL_LABELS: Record<string, string> = {
  none_smooth: "Smooth — no friction",
  timer_stress: "Timer stressful",
  navigation_unclear: "Navigation unclear",
  too_hard: "Too hard",
  wording_unclear: "Wording unclear",
  too_many_steps: "Too many steps",
}

function fmtSec(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "—"
  return `${(ms / 1000).toFixed(2)}s`
}

function fmtNum(val: number | null, digits = 2, suffix = ""): string {
  if (val === null || !Number.isFinite(val)) return "—"
  return `${val.toFixed(digits)}${suffix}`
}

interface CognitiveFeedbackCardProps {
  cognitive: CognitiveTelemetrySummary
  feedback: StudyFeedbackSummary
}

export function CognitiveFeedbackCard({
  cognitive,
  feedback,
}: CognitiveFeedbackCardProps) {
  const cogStats = [
    { label: "Mean Delay (μτ)", value: fmtSec(cognitive.meanLatencyMs) },
    { label: "Latency Spread (στ)", value: fmtSec(cognitive.meanLatencyStdMs) },
    { label: "First-Touch Delay", value: fmtSec(cognitive.meanFirstTouchMs) },
    { label: "Hesitation Index (CHI)", value: fmtNum(cognitive.meanHesitationIndex, 2, "×") },
    { label: "Error Rate", value: fmtNum(cognitive.meanErrorRatePct, 1, "%") },
    { label: "Option Switches / Q", value: fmtNum(cognitive.meanOptionSwitchRate, 2) },
    { label: "Scaffolding Rate (η)", value: fmtNum(cognitive.meanScaffoldingRate, 3) },
    {
      label: "Fatigue Slope",
      value:
        cognitive.meanLatencySlopeMs === null
          ? "—"
          : `${cognitive.meanLatencySlopeMs >= 0 ? "+" : ""}${(cognitive.meanLatencySlopeMs / 1000).toFixed(2)}s`,
    },
  ]

  const downfallEntries = Object.entries(feedback.downfallCounts).sort((a, b) => b[1] - a[1])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section
        aria-label="Cognitive math telemetry"
        className="ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-4 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-frame pb-2.5">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
            <h3 className="font-serif text-base font-bold text-foreground">
              Cognitive Math Telemetry
            </h3>
          </div>
          <span className="ink-stamp bg-surface-deep text-foreground px-2 py-0.5 text-[10px] tabular-nums">
            {cognitive.samples} {cognitive.samples === 1 ? "RUN" : "RUNS"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {cogStats.map((item) => (
            <div
              key={item.label}
              className="bg-surface-deep border-2 border-frame/40 rounded-sm p-2.5 min-w-0"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-muted-foreground truncate">
                {item.label}
              </p>
              <p className="font-mono text-lg font-extrabold tabular-nums text-foreground mt-0.5">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
          Derived from confirmed responses (`score + wrongAnswers` denominator). CHI = mean delay ÷ 2.5s baseline; positive fatigue slope indicates slowing in the second half of a run.
        </p>
      </section>

      <section
        aria-label="Pilot study feedback summary"
        className="ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-4 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-frame pb-2.5">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
            <h3 className="font-serif text-base font-bold text-foreground">
              Pilot Feedback Summary
            </h3>
          </div>
          <span className="ink-stamp bg-surface-deep text-foreground px-2 py-0.5 text-[10px] tabular-nums">
            Responses: {feedback.responses}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-surface-deep border-2 border-frame/40 rounded-sm p-2.5 text-center min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase text-muted-foreground">Learning</p>
            <p className="font-mono text-xl font-extrabold tabular-nums text-foreground mt-0.5">
              {feedback.meanLearningRating === null ? "—" : `${feedback.meanLearningRating.toFixed(1)}/5`}
            </p>
          </div>
          <div className="bg-surface-deep border-2 border-frame/40 rounded-sm p-2.5 text-center min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase text-muted-foreground">Nav UX</p>
            <p className="font-mono text-xl font-extrabold tabular-nums text-foreground mt-0.5">
              {feedback.meanUsabilityRating === null ? "—" : `${feedback.meanUsabilityRating.toFixed(1)}/5`}
            </p>
          </div>
          <div className="bg-surface-deep border-2 border-frame/40 rounded-sm p-2.5 text-center min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase text-muted-foreground">Motivation</p>
            <p className="font-mono text-xl font-extrabold tabular-nums text-foreground mt-0.5">
              {feedback.meanMotivationRating === null ? "—" : `${feedback.meanMotivationRating.toFixed(1)}/5`}
            </p>
          </div>
        </div>

        {downfallEntries.length > 0 ? (
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
              Reported Friction Tags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {downfallEntries.map(([tag, count]) => (
                <span
                  key={tag}
                  className="bg-surface-deep border border-frame rounded-sm px-2 py-1 font-mono text-[11px] font-bold text-foreground tabular-nums"
                >
                  {DOWNFALL_LABELS[tag] ?? formatLabel(tag)}: {count}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p role="status" className="text-xs font-sans text-muted-foreground">
            No pilot check-ins yet. Modal triggers after Unit 01 completion or 3 plays (or via Tools → Study Check-In).
          </p>
        )}

        {feedback.recentNotes.length > 0 && (
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
              Recent Anonymized Notes
            </p>
            <ul className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
              {feedback.recentNotes.map((entry, idx) => (
                <li
                  key={`${entry.ts}-${idx}`}
                  className="bg-surface-deep border-l-4 border-l-primary px-2.5 py-1.5 text-xs font-sans text-foreground break-words"
                >
                  <p>{entry.note}</p>
                  <p className="font-mono text-[10px] text-muted-foreground mt-0.5">
                    {formatLabel(entry.subjectId)}
                    {typeof entry.learningRating === "number" ? ` · Learning ${entry.learningRating}/5` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
