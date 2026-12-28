"use client"

import { useState, useMemo } from "react"
import type { RunRecord, AggregateStats, GameModeId } from "@/lib/mold-types"
import { gradeBgColor, formatTime, formatDate, modeLabel, GAME_MODES } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

interface PerformanceTableProps {
  runs: RunRecord[]
  stats: AggregateStats
  className?: string
}

export function PerformanceTable({ runs, stats, className }: PerformanceTableProps) {
  const [selectedFilterMode, setSelectedFilterMode] = useState<GameModeId | "all">("all")
  const [showAllRuns, setShowAllRuns] = useState(false)

  // Filter runs by mode if selected
  const filteredRuns = useMemo(() => {
    if (selectedFilterMode === "all") return runs
    return runs.filter((r) => r.mode === selectedFilterMode)
  }, [runs, selectedFilterMode])

  // Slice by density (5 vs All)
  const displayedRuns = useMemo(() => {
    if (showAllRuns) return filteredRuns
    return filteredRuns.slice(0, 5)
  }, [filteredRuns, showAllRuns])

  return (
    <section className={cn("flex flex-col gap-4", className)} aria-label="Performance Telemetry">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-frame pb-2.5">
        <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2">
          <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px]">
            LOG
          </span>
          <span className="text-muted-foreground" aria-hidden="true">//</span>
          <span>Quiz History</span>
        </h2>
        {/* Mode Filter Pills */}
        {runs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter runs by game mode">
            <button
              type="button"
              onClick={() => setSelectedFilterMode("all")}
              aria-pressed={selectedFilterMode === "all"}
              title="Show all quiz runs"
              className={cn(
                "px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.12em] rounded-sm border-2 transition-colors focus-ring cursor-pointer tabular-nums",
                selectedFilterMode === "all"
                  ? "border-frame bg-primary text-primary-foreground font-bold"
                  : "border-frame/50 bg-surface-deep text-foreground hover:border-frame hover:bg-card"
              )}
            >
              ALL ({runs.length})
            </button>
            {GAME_MODES.map((m) => {
              const count = runs.filter((r) => r.mode === m.id).length
              if (count === 0) return null
              const isSelected = selectedFilterMode === m.id
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setSelectedFilterMode(m.id)}
                  aria-pressed={isSelected}
                  title={`Filter history to ${m.label} (${count} runs)`}
                  className={cn(
                    "px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.12em] rounded-sm border-2 transition-colors focus-ring cursor-pointer tabular-nums",
                    isSelected
                      ? "border-frame bg-primary text-primary-foreground font-bold"
                      : "border-frame/50 bg-surface-deep text-foreground hover:border-frame hover:bg-card"
                  )}
                >
                  {m.id} ({count})
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Aggregate stats strip */}
      <div className="ink-frame bg-frame overflow-hidden rounded-sm grid grid-cols-2 sm:grid-cols-4 gap-0.5">
        <StatCell label="Quizzes Taken" value={String(stats.totalRuns)} />
        <StatCell label="Best Score" value={`${stats.bestScore}%`} accent />
        <StatCell label="Best Streak" value={`×${stats.bestStreak}`} accent />
        <StatCell label="Avg. Score" value={`${stats.averageScore}%`} />
      </div>

      {/* Runs table or empty state */}
      {runs.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-2 py-12 px-4 rounded-sm border-2 border-dashed border-frame/60 bg-surface-deep/60 text-foreground"
          role="status"
          aria-live="polite"
        >
          <p className="text-xs font-mono font-bold uppercase tracking-[0.16em]">NO QUIZZES RECORDED</p>
          <p className="text-xs font-sans text-muted-foreground">Complete your first session to begin tracking.</p>
        </div>
      ) : filteredRuns.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-3 py-8 px-4 rounded-sm border-2 border-dashed border-frame/60 bg-surface-deep/60 text-foreground"
          role="status"
          aria-live="polite"
        >
          <p className="text-xs font-mono font-bold uppercase tracking-[0.16em]">NO RUNS FOR SELECTED FILTER</p>
          <button
            type="button"
            onClick={() => setSelectedFilterMode("all")}
            className="ink-btn bg-card text-foreground hover:bg-secondary px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.14em] rounded-sm focus-ring cursor-pointer"
          >
            Clear mode filter
          </button>
        </div>
      ) : (
        <div className="ink-frame bg-card rounded-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Recent runs">
              <thead>
                <tr className="border-b-2 border-frame bg-surface-deep">
                  <th className="text-left px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em]">DATE</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em]">MODE</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em]">SCORE</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em] hidden sm:table-cell">ANSWERS</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em] hidden sm:table-cell">TIME</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em] hidden md:table-cell">STREAK</th>
                  <th className="text-center px-4 py-2.5 text-[11px] font-mono font-bold text-foreground uppercase tracking-[0.14em]">GRADE</th>
                </tr>
              </thead>
              <tbody>
                {displayedRuns.map((run, i) => (
                  <RunRow key={run.id} run={run} isEven={i % 2 === 0} />
                ))}
              </tbody>
            </table>
          </div>
          {filteredRuns.length > 5 && (
            <div className="p-3 border-t-2 border-frame bg-surface-deep flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllRuns(!showAllRuns)}
                aria-expanded={showAllRuns}
                className="ink-btn bg-card text-foreground hover:bg-secondary text-[11px] font-mono font-bold uppercase tracking-[0.14em] focus-ring px-3.5 py-1.5 rounded-sm cursor-pointer tabular-nums"
              >
                {showAllRuns ? `SHOW RECENT (5)` : `VIEW ALL (${filteredRuns.length} RUNS)`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

function StatCell({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 px-4 py-3.5",
        accent ? "bg-surface-deep border-t-4 border-t-primary" : "bg-card"
      )}
    >
      <span className="text-[10px] font-mono font-bold uppercase text-muted-foreground tracking-[0.14em]">
        {label}
      </span>
      <span
        className={cn(
          "text-xl font-mono font-bold tabular-nums",
          accent ? "text-status-warning" : "text-foreground"
        )}
      >
        {value}
      </span>
    </div>
  )
}

function RunRow({ run, isEven }: { run: RunRecord; isEven: boolean }) {
  return (
    <tr
      className={cn(
        "border-b border-border last:border-0 transition-colors hover:bg-surface-deep/75",
        isEven ? "bg-card" : "bg-surface-deep/35"
      )}
    >
      <td className="px-4 py-3 text-xs font-mono text-muted-foreground whitespace-nowrap tabular-nums">
        {formatDate(run.date)}
      </td>
      <td className="px-4 py-3">
        <span className="text-xs font-sans font-semibold text-foreground">
          {modeLabel(run.mode)}
        </span>
      </td>
      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-foreground tabular-nums">
        {run.score}%
      </td>
      <td className="px-4 py-3 text-right font-mono text-xs text-muted-foreground hidden sm:table-cell tabular-nums">
        {run.correctAnswers}/{run.totalQuestions}
      </td>
      <td className="px-4 py-3 text-right font-mono text-xs text-muted-foreground hidden sm:table-cell tabular-nums">
        {formatTime(run.timeTaken)}
      </td>
      <td className="px-4 py-3 text-right font-mono text-xs text-muted-foreground hidden md:table-cell tabular-nums">
        ×{run.streak}
      </td>
      <td className="px-4 py-3 text-center">
        <span
          className={cn(
            "inline-block px-2 py-0.5 text-xs font-mono font-bold rounded-sm border-2 tabular-nums",
            gradeBgColor(run.grade)
          )}
        >
          {run.grade}
        </span>
      </td>
    </tr>
  )
}
