"use client"

import { Terminal } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CognitiveTelemetryEvent } from "@/lib/telemetry/telemetry-types"
import { getEventTypeMeta } from "./helpers"
import { FOCUS_CLASS } from "./types"

interface ChartsPanelProps {
  recentEvents: CognitiveTelemetryEvent[]
  onClearSink: () => void
}

export function ChartsPanel({ recentEvents, onClearSink }: ChartsPanelProps) {
  return (
    <div
      role="tabpanel"
      id="analytics-panel-stream"
      aria-labelledby="analytics-tab-stream"
      tabIndex={0}
      className={cn("ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-3 font-mono text-xs animate-fade-in", FOCUS_CLASS)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-frame pb-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Terminal className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-foreground">
            Live Telemetry Ingestion Sink
          </h2>
          <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
            {recentEvents.length} Captured Events
          </span>
        </div>
        <button
          type="button"
          onClick={onClearSink}
          className={cn(
            "ink-btn bg-surface-deep text-foreground hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-[0.12em] px-2.5 py-1 cursor-pointer whitespace-nowrap",
            FOCUS_CLASS
          )}
        >
          CLEAR SINK
        </button>
      </div>

      {recentEvents.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="text-center py-12 font-sans text-muted-foreground text-xs"
        >
          No events currently in memory. Answer quiz questions or click elements on the page to watch real telemetry stream.
        </div>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
          {recentEvents.map((ev, i) => {
            const eventMeta = getEventTypeMeta(ev.type)
            return (
              <div
                key={ev.id || i}
                className="p-2.5 border-2 border-frame bg-surface-deep rounded-sm flex flex-wrap items-center justify-between gap-2 text-[11px] hover:bg-secondary transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <span className="text-muted-foreground text-[10px] tabular-nums whitespace-nowrap">
                    {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : "—"}
                  </span>
                  <span
                    className={cn(
                      "ink-stamp text-[10px] px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap",
                      eventMeta.badgeClass
                    )}
                  >
                    <eventMeta.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {ev.type.replaceAll("_", " ")}
                  </span>
                  <span className="text-foreground font-sans text-xs break-words min-w-0">
                    {ev.category} · {ev.subjectId || "global"}
                  </span>
                </div>

                <span className="text-muted-foreground text-[10px] shrink-0 font-mono tabular-nums whitespace-nowrap">
                  ID: {ev.id.slice(-8)}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
