"use client"

import { Activity, CheckCircle2, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LighthouseAuditReport } from "@/lib/analytics/lighthouse-service"
import {
  getCwvStatusMeta,
  getFcpBadgeMeta,
  getScoreStatusMeta,
} from "./helpers"
import { LighthouseChecklist } from "./lighthouse-checklist"
import { FOCUS_CLASS } from "./types"

interface LighthousePanelProps {
  report: LighthouseAuditReport
}

export function LighthousePanel({ report }: LighthousePanelProps) {
  const fcpMeta = getFcpBadgeMeta(report.liveMetrics.fcpMs)

  return (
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
      <LighthouseChecklist audits={report.audits} />
    </div>
  )
}
