"use client"

import { useMemo } from "react"
import { cn } from "@/lib/utils"
import { useStats } from "@/lib/game/stats-context"
import { SketchCard } from "@/components/mold/common/sketch-card"

export function TelemetryPanel() {
  const { stats } = useStats()
  const accuracyPct = stats.averageScore || 0
  const averageResponseTimeMs = stats.averageResponseTimeMs || 0
  
  const roundedAccuracy = Math.round(accuracyPct)

  // 10 segments filled if under 1000ms. 1 segment if over 5000ms. Linear interpolation.
  const speedSegments = useMemo(() => {
    if (averageResponseTimeMs === 0) return 0
    if (averageResponseTimeMs <= 1000) return 10
    if (averageResponseTimeMs >= 5000) return 1
    return Math.max(1, Math.min(10, Math.round(10 - ((averageResponseTimeMs - 1000) / 444))))
  }, [averageResponseTimeMs])

  const accuracyTone =
    roundedAccuracy >= 80
      ? "text-status-success"
      : roundedAccuracy >= 60
        ? "text-status-warning"
        : roundedAccuracy > 0
          ? "text-status-danger"
          : "text-foreground"

  return (
    <SketchCard
      as="section"
      surface="surface"
      radius="b"
      innerClassName="p-5 sm:p-6 space-y-5 select-none"
    >
      <div className="flex justify-between items-center gap-2 select-none border-b-2 border-frame/25 pb-3">
        <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase">
          PERFORMANCE STATS
        </h2>
        <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
          STATS
        </span>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Accuracy telemetry bar with dynamic milestones */}
          <div className="space-y-2.5">
            <div className="flex justify-between items-center font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-[0.14em]">
              <span>ACCURACY RATE</span>
              <span className={cn("text-xs font-bold tabular-nums", accuracyTone)}>
                {roundedAccuracy}%
              </span>
            </div>

            <div
              className="h-5 bg-surface-deep border-2 border-frame flex gap-1 p-0.5 rounded-sm"
              role="meter"
              aria-label={`Average accuracy is ${roundedAccuracy}%`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={roundedAccuracy}
            >
              {Array.from({ length: 10 }).map((_, i) => {
                const isFilled = i < Math.ceil(accuracyPct / 10)
                return (
                  <div
                    key={i}
                    className={cn(
                      "h-full flex-1 transition-colors duration-300 border",
                      isFilled
                        ? "bg-status-success border-frame/60"
                        : "bg-card border-frame/15"
                    )}
                  />
                )
              })}
            </div>

            {/* Dynamic Milestones under Accuracy Bar */}
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 font-mono text-[10px] text-muted-foreground pt-0.5 select-none">
              <span
                className={cn(
                  "flex items-center gap-1 transition-colors duration-200 tabular-nums",
                  accuracyPct >= 60 ? "text-status-warning font-bold" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0",
                    accuracyPct >= 60 ? "bg-status-warning border border-frame" : "bg-border"
                  )}
                  aria-hidden="true"
                />
                60% PASS
              </span>

              <span
                className={cn(
                  "flex items-center gap-1 transition-colors duration-200 tabular-nums",
                  accuracyPct >= 80 ? "text-status-info font-bold" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0",
                    accuracyPct >= 80 ? "bg-status-info border border-frame" : "bg-border"
                  )}
                  aria-hidden="true"
                />
                80% EXPERT
              </span>

              <span
                className={cn(
                  "flex items-center gap-1 transition-colors duration-200 tabular-nums",
                  accuracyPct >= 90 ? "text-status-success font-bold" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0",
                    accuracyPct >= 90 ? "bg-status-success border border-frame" : "bg-border"
                  )}
                  aria-hidden="true"
                />
                90% MASTER
              </span>

              <span
                className={cn(
                  "flex items-center gap-1 transition-colors duration-200 tabular-nums",
                  accuracyPct >= 97 ? "text-grade-s-plus font-bold" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0",
                    accuracyPct >= 97 ? "bg-primary border border-frame" : "bg-border"
                  )}
                  aria-hidden="true"
                />
                97% S+
              </span>
            </div>
          </div>

          {/* Average response time speed telemetry bar */}
          <div className="space-y-2.5">
            <div className="flex justify-between items-center font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-[0.14em]">
              <span>AVG RESPONSE TIME</span>
              <span className="text-xs text-foreground font-bold tabular-nums">
                {averageResponseTimeMs > 0 ? `${averageResponseTimeMs.toLocaleString()} MS` : "—"}
              </span>
            </div>

            <div
              className="h-5 bg-surface-deep border-2 border-frame flex gap-1 p-0.5 rounded-sm"
              role="meter"
              aria-label={`Average response time is ${averageResponseTimeMs} milliseconds`}
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={averageResponseTimeMs > 0 ? speedSegments : 0}
            >
              {Array.from({ length: 10 }).map((_, i) => {
                const isFilled = averageResponseTimeMs > 0 ? i < speedSegments : false
                return (
                  <div
                    key={i}
                    className={cn(
                      "h-full flex-1 transition-colors duration-300 border",
                      isFilled
                        ? "bg-primary border-frame/60"
                        : "bg-card border-frame/15"
                    )}
                  />
                )
              })}
            </div>

            {/* Custom speed calibration legend */}
            <div className="flex justify-between gap-2 font-mono text-[10px] text-muted-foreground pt-0.5 select-none tabular-nums">
              <span>SLOWER (&gt;5s)</span>
              <span>AVERAGE (2.5s)</span>
              <span>FAST (&lt;1s)</span>
            </div>
          </div>
        </div>
      </div>
    </SketchCard>
  )
}
