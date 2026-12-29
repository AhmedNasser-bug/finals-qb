"use client"

import React from "react"
import { Activity, Eye, Sparkles, Timer, Trophy } from "lucide-react"
import {
  formatStudyDurationSec,
  type AchievementEffectivenessMetrics,
} from "@/lib/study/pedagogical-metrics"
import { cn } from "@/lib/utils"

interface AchievementEffectivenessCardProps {
  metrics: AchievementEffectivenessMetrics
}

function fmtPct(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return "—"
  return `${val}%`
}

function fmtMean(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return "—"
  return val.toFixed(2)
}

export function AchievementEffectivenessCard({
  metrics,
}: AchievementEffectivenessCardProps) {
  const continuationDelta =
    metrics.continuationRateAfterUnlockPct !== null &&
    metrics.baselineContinuationRatePct !== null
      ? metrics.continuationRateAfterUnlockPct - metrics.baselineContinuationRatePct
      : null

  const hasActivity = metrics.totalUnlocks > 0 || metrics.galleryOpens > 0

  return (
    <section
      aria-label="Achievement effectiveness metrics"
      className="ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-frame pb-3">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Trophy className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
            <h3 className="font-serif text-base sm:text-lg font-bold text-foreground">
              Achievement &amp; Secret Unlock Effectiveness
            </h3>
          </div>
          <p className="text-xs font-sans text-muted-foreground">
            Measures whether trophy unlocks and secret teasers motivate learners to keep drilling.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="ink-stamp bg-primary text-primary-foreground border-frame text-[10px] px-2 py-0.5 tabular-nums whitespace-nowrap">
            {metrics.totalUnlocks} unlocks
          </span>
          <span className="ink-stamp bg-status-warning text-status-warning-foreground border-frame text-[10px] px-2 py-0.5 inline-flex items-center gap-1 tabular-nums whitespace-nowrap">
            <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
            {metrics.secretUnlocks} secret
          </span>
        </div>
      </div>

      {!hasActivity ? (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-sans text-muted-foreground py-3"
        >
          No achievement unlocks or gallery opens recorded yet for this view. Complete a drill or
          open Trophies to populate live effectiveness metrics.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="ink-frame-sm bg-surface-deep rounded-sm p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.1em]">
                Unlock Participation
              </span>
              <Trophy className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
              {metrics.unlockParticipationRatePct}%
            </p>
            <p className="text-[11px] font-mono tabular-nums text-muted-foreground">
              {metrics.uniqueUnlockers} unique learner{metrics.uniqueUnlockers === 1 ? "" : "s"}
            </p>
          </div>

          <div className="ink-frame-sm bg-surface-deep rounded-sm p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.1em]">
                Continuation Lift
              </span>
              <Activity className="w-3.5 h-3.5 text-status-success shrink-0" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <p className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                {fmtPct(metrics.continuationRateAfterUnlockPct)}
              </p>
              {continuationDelta !== null && (
                <span
                  className={cn(
                    "ink-stamp text-[10px] px-1.5 py-0.5 tabular-nums leading-none",
                    continuationDelta >= 0
                      ? "bg-status-success text-status-success-foreground"
                      : "bg-status-danger text-status-danger-foreground"
                  )}
                >
                  {continuationDelta >= 0 ? `+${continuationDelta}pp` : `${continuationDelta}pp`}
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono tabular-nums text-muted-foreground">
              Baseline: {fmtPct(metrics.baselineContinuationRatePct)}
            </p>
          </div>

          <div className="ink-frame-sm bg-surface-deep rounded-sm p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.1em]">
                Runs / Learner
              </span>
              <Sparkles className="w-3.5 h-3.5 text-status-info shrink-0" aria-hidden="true" />
            </div>
            <p className="text-lg font-extrabold font-mono tabular-nums text-foreground">
              {fmtMean(metrics.meanRunsWithUnlock)} vs {fmtMean(metrics.meanRunsWithoutUnlock)}
            </p>
            <p className="text-[11px] font-sans text-muted-foreground">
              With unlock vs. without unlock
            </p>
          </div>

          <div className="ink-frame-sm bg-surface-deep rounded-sm p-3 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.1em]">
                Time to 1st Unlock
              </span>
              <Timer className="w-3.5 h-3.5 text-status-info shrink-0" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
              {formatStudyDurationSec(metrics.medianTimeToFirstUnlockSec)}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-muted-foreground inline-flex items-center gap-1">
              <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
              {metrics.galleryOpens} gallery open{metrics.galleryOpens === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
