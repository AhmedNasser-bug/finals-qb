"use client"

import React from "react"
import { Clock } from "lucide-react"
import { useStats } from "@/lib/game/stats-context"
import { SketchCard } from "@/components/mold/common/sketch-card"

export function SessionStatsPanel() {
  const { dayStreak, stats } = useStats()

  return (
    <SketchCard
      as="section"
      surface="surface"
      radius="a"
      innerClassName="p-5 sm:p-6 space-y-4 select-none"
    >
      <div className="flex items-center gap-2 border-b-2 border-frame/25 pb-3">
        <Clock className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
        <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase">
          HISTORICAL_SESSION_STATS
        </h2>
      </div>

      <div className="flex flex-col gap-3 font-mono text-[11px]">
        <div className="flex items-center justify-between gap-2 border-b-2 border-frame/20 pb-2.5">
          <span className="text-muted-foreground font-bold uppercase tracking-[0.1em]">TOTAL_SESSIONS</span>
          <span className="font-bold text-foreground tabular-nums">{stats.totalRuns}</span>
        </div>
        <div className="flex items-center justify-between gap-2 border-b-2 border-frame/20 pb-2.5">
          <span className="text-muted-foreground font-bold uppercase tracking-[0.1em]">DAY_STREAK</span>
          <span className="font-bold text-status-warning tabular-nums">{dayStreak} {dayStreak === 1 ? "DAY" : "DAYS"}</span>
        </div>
        <div className="flex items-center justify-between gap-2 pb-0.5">
          <span className="text-muted-foreground font-bold uppercase tracking-[0.1em]">AVG_ACCURACY</span>
          <span className="font-bold text-status-success tabular-nums">
            {stats.averageScore ? `${Math.round(stats.averageScore)}%` : "—"}
          </span>
        </div>
      </div>
    </SketchCard>
  )
}
