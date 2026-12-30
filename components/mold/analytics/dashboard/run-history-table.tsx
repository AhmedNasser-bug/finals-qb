"use client"

import Link from "next/link"
import { History, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import { gradeColor, modeLabel, type RunRecord } from "@/lib/mold-types"
import { getRunAccuracyColor } from "./helpers"
import { FOCUS_CLASS } from "./types"

interface RunHistoryTableProps {
  actualRuns: RunRecord[]
}

export function RunHistoryTable({ actualRuns }: RunHistoryTableProps) {
  return (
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
  )
}
