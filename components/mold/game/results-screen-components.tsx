import * as React from "react"
import { formatTime, gradeColor, gradeBgClass, type LetterGrade } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

// ─── Stats Grid ──────────────────────────────────────────────────────────────

export interface StatsGridProps {
  elapsedSeconds: number
  avgTimeSec: string | null
  bestStreak: number
  xpYield: number
}

export function StatsGrid({ elapsedSeconds, avgTimeSec, bestStreak, xpYield }: StatsGridProps) {
  return (
    <div className="lg:col-span-4 ink-frame bg-frame grid grid-cols-2 gap-[2px] overflow-hidden rounded-sm">
      <div className="bg-card p-4 sm:p-5 flex flex-col justify-between min-h-[7.5rem] min-w-0">
        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">TIME ELAPSED</span>
        <span className="font-mono text-xl font-black text-foreground tabular-nums">
          {elapsedSeconds > 0 ? formatTime(elapsedSeconds) : "0:00"}
        </span>
      </div>
      <div className="bg-card p-4 sm:p-5 flex flex-col justify-between min-h-[7.5rem] min-w-0">
        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">AVG. TIME / QUESTION</span>
        <span className="font-mono text-xl font-black text-foreground tabular-nums">
          {avgTimeSec !== null ? `${avgTimeSec}S` : "—"}
        </span>
      </div>
      <div className="bg-card p-4 sm:p-5 flex flex-col justify-between min-h-[7.5rem] min-w-0">
        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">BEST STREAK</span>
        <span className="font-mono text-xl font-black text-status-warning tabular-nums">{bestStreak}</span>
      </div>
      <div className="bg-card p-4 sm:p-5 flex flex-col justify-between min-h-[7.5rem] min-w-0">
        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">POINTS EARNED</span>
        <span className="font-mono text-xl font-black text-status-success tabular-nums">+{xpYield.toLocaleString()}</span>
      </div>
    </div>
  )
}

// ─── Sequence Map ────────────────────────────────────────────────────────────

export interface SequenceMapProps {
  pixels: ("correct" | "wrong" | "skipped")[]
  total: number
  pixelCount: number
  score: number
  wrongCountVal: number
  skipCount: number
}

export function SequenceMap({ pixels, total, pixelCount, score, wrongCountVal, skipCount }: SequenceMapProps) {
  const columns = Math.max(1, Math.min(pixelCount, 20))

  return (
    <div className="lg:col-span-8 ink-frame bg-card p-5 sm:p-6 md:p-8 relative overflow-hidden rounded-sm min-w-0">
      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b-2 border-frame/20 pb-3">
          <h3 className="font-serif font-bold text-lg sm:text-xl tracking-tight uppercase text-foreground">
            QUESTION RESULTS MAP
          </h3>
          <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted-foreground tabular-nums">
            QUESTION INDEX: {String(1).padStart(3, "0")} - {String(total).padStart(3, "0")}
          </span>
        </div>

        {/* Pixel grid — up to 100 cells, auto-cols to fit container */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {pixels.map((state, i) => (
            <div
              key={i}
              data-status={state}
              title={`Q${i + 1}: ${state === "correct" ? "Correct" : state === "wrong" ? "Wrong" : "Skipped"}`}
              className={cn(
                "aspect-square rounded-[2px] min-h-[10px]",
                state === "correct"
                  ? "bg-status-success border border-frame"
                  : state === "wrong"
                    ? "bg-status-danger border-2 border-frame"
                    : "bg-surface-deep border border-dashed border-frame/60"
              )}
            />
          ))}
        </div>

        {/* Legend (WCAG 1.4.1 symbols + borders + text labels) */}
        <div className="flex gap-x-5 gap-y-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className="w-4 h-4 bg-status-success text-status-success-foreground border border-frame rounded-[2px] inline-flex items-center justify-center font-mono text-[9px] font-black leading-none"
              aria-hidden="true"
            >
              ✓
            </span>
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-foreground tabular-nums">
              CORRECT [{score}]
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-4 h-4 bg-status-danger text-status-danger-foreground border border-frame rounded-[2px] inline-flex items-center justify-center font-mono text-[9px] font-black leading-none"
              aria-hidden="true"
            >
              ✕
            </span>
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-foreground tabular-nums">
              WRONG [{wrongCountVal}]
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-4 h-4 bg-surface-deep text-foreground border border-dashed border-frame rounded-[2px] inline-flex items-center justify-center font-mono text-[9px] font-black leading-none"
              aria-hidden="true"
            >
              –
            </span>
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-foreground tabular-nums">
              SKIPPED [{skipCount}]
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Module Performance ──────────────────────────────────────────────────────

export interface ModulePerformanceProps {
  modules: {
    id: string
    name: string
    pct: number | null
    grade: string
  }[]
  resolveGradeColor?: (g: string) => string
}

export function ModulePerformance({ modules }: ModulePerformanceProps) {
  if (modules.length === 0) return null

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-serif font-bold text-xl sm:text-2xl tracking-tight uppercase text-foreground">
        CATEGORY SUMMARY
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modules.map((mod) => {
          const hasData = mod.pct !== null
          const clampedPct = hasData ? Math.max(0, Math.min(100, mod.pct as number)) : 0
          return (
            <div key={mod.id} className="ink-frame-sm bg-card p-5 sm:p-6 flex flex-col gap-4 rounded-sm min-w-0">
              <div className="flex items-start justify-between gap-2 min-w-0">
                <h4 className="font-sans font-bold text-sm text-foreground uppercase tracking-wide break-words min-w-0 flex-1">
                  {mod.name}
                </h4>
                <span className="ink-stamp shrink-0 bg-surface-deep text-foreground px-1.5 py-0.5 text-[9px] leading-none tabular-nums">
                  {mod.id}
                </span>
              </div>
              <div className="space-y-2 mt-auto">
                <div className="flex justify-between items-end gap-2">
                  <span className="font-mono text-[10px] text-muted-foreground uppercase font-bold tracking-[0.14em] tabular-nums">
                    {hasData ? `ACCURACY ${clampedPct}%` : "UNANSWERED"}
                  </span>
                  <span className={cn("font-mono text-base font-black tabular-nums", hasData ? gradeColor(mod.grade as LetterGrade) : "text-muted-foreground")}>
                    {mod.grade}
                  </span>
                </div>
                {/* h-4 (16px) - border-2 (4px) - p-0.5 (4px) = 8px inner fill height */}
                <div
                  role="progressbar"
                  aria-valuenow={clampedPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={hasData ? `${mod.name} accuracy: ${clampedPct}%` : `${mod.name}: no answered questions`}
                  className="h-4 w-full p-0.5 bg-surface-deep border-2 border-frame rounded-sm overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className={cn(
                      "h-full rounded-[1px] transition-all duration-700 ease-out",
                      hasData ? gradeBgClass(mod.grade as LetterGrade) : "bg-surface-deep"
                    )}
                    style={{ width: `${clampedPct}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
