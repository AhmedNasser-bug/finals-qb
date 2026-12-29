"use client"

import { Activity, Flame, Gauge, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LighthouseAuditReport } from "@/lib/analytics/lighthouse-service"
import {
  getFcpBadgeMeta,
  getFrictionStatusMeta,
  getScoreStatusMeta,
} from "./helpers"
import type { FrictionSummary } from "./types"

interface OverviewKpisProps {
  report: LighthouseAuditReport
  frictionSummary: FrictionSummary
}

export function OverviewKpis({ report, frictionSummary }: OverviewKpisProps) {
  const overallMeta = getScoreStatusMeta(report.overallScore)
  const frictionMeta = getFrictionStatusMeta(frictionSummary.frictionIndex)
  const fcpMeta = getFcpBadgeMeta(report.liveMetrics.fcpMs)

  return (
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
  )
}
