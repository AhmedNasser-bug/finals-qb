"use client"

import { AlertTriangle, CheckCircle2, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { InkHighlightStroke } from "@/components/mold/common/ink-ornaments"
import { InkLocalDecksIllustration } from "@/components/mold/common/ink-illustrations"
import { SketchCard } from "@/components/mold/common/sketch-card"

interface HeaderWellProps {
  subjectName: string
  description: string
  runCount: number
  visualAccuracyPct: number
  onSwitchToRoadmap?: () => void
}

export function HeaderWell({
  subjectName,
  description,
  runCount,
  visualAccuracyPct,
  onSwitchToRoadmap,
}: HeaderWellProps) {
  const accuracyValue = runCount > 0 ? visualAccuracyPct : 0
  const statusTone =
    runCount === 0
      ? {
          textClass: "text-foreground",
          label: "READY · 0 RUNS",
          Icon: Target,
        }
      : accuracyValue >= 70
        ? {
            textClass: "text-status-success",
            label: `${runCount} ${runCount === 1 ? "RUN" : "RUNS"} · PASS`,
            Icon: CheckCircle2,
          }
        : accuracyValue >= 60
          ? {
              textClass: "text-status-warning",
              label: `${runCount} ${runCount === 1 ? "RUN" : "RUNS"} · REVIEW`,
              Icon: AlertTriangle,
            }
          : {
              textClass: "text-status-danger",
              label: `${runCount} ${runCount === 1 ? "RUN" : "RUNS"} · FOCUS`,
              Icon: AlertTriangle,
            }

  const StatusIcon = statusTone.Icon

  return (
    <SketchCard
      as="header"
      surface="surface-deep"
      radius="a"
      cornerTicks
      className="mb-8 animate-ink-snap"
      innerClassName="p-5 sm:p-6 md:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ink-stamp inline-block bg-foreground text-background px-2.5 py-0.5 text-[10px] tracking-[0.16em]">
              ACTIVE SUBJECT
            </span>
            {onSwitchToRoadmap && (
              <button
                type="button"
                onClick={onSwitchToRoadmap}
                className="ink-btn-gold px-2.5 py-0.5 rounded-sm font-mono text-[10px] font-bold uppercase tracking-[0.12em] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Try Roadmap (B) →
              </button>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-serif font-black tracking-tight text-foreground leading-[1.08] break-words">
            <span className="relative inline-block pb-1.5">
              {subjectName}
              <InkHighlightStroke className="absolute -bottom-0.5 left-0 w-full max-w-[260px] h-3" />
            </span>{" "}
            <span className="ink-stamp inline-block align-middle bg-primary text-primary-foreground px-2 py-0.5 text-[10px] sm:text-xs ml-0 md:ml-1.5 mt-1 md:mt-0">
              M1
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans max-w-xl font-medium">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <InkLocalDecksIllustration className="w-14 h-12 shrink-0 hidden sm:block" />
          <div className="ink-frame-sm bg-card text-foreground px-4 py-3 sm:px-5 sm:py-4 rounded-sm flex flex-col items-start md:items-end gap-1.5 shrink-0">
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.16em] font-bold">
              AVERAGE ACCURACY
            </div>
            <div
              className={cn(
                "text-2xl sm:text-3xl md:text-4xl font-mono tabular-nums font-bold leading-none flex items-center gap-2",
                statusTone.textClass
              )}
            >
              <StatusIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
              <span>{runCount > 0 ? `${accuracyValue.toFixed(1)}%` : "—"}</span>
            </div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.12em] tabular-nums">
              {statusTone.label}
            </div>
          </div>
        </div>
      </div>
    </SketchCard>
  )
}
