"use client"

import {
  Flame,
  MousePointer,
  MousePointerClick,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { RunRecord } from "@/lib/mold-types"
import { RunHistoryTable } from "./run-history-table"
import { FOCUS_CLASS, type FrictionSummary } from "./types"

interface RetentionPanelProps {
  frictionSummary: FrictionSummary
  actualRuns: RunRecord[]
}

export function RetentionPanel({ frictionSummary, actualRuns }: RetentionPanelProps) {
  return (
    <div
      role="tabpanel"
      id="analytics-panel-clarity"
      aria-labelledby="analytics-tab-clarity"
      tabIndex={0}
      className={cn("space-y-6 animate-fade-in", FOCUS_CLASS)}
    >
      {/* Real Educational Context Banner */}
      <div className="ink-frame-sm tex-surface-deep border-l-4 border-l-primary p-4 rounded-sm space-y-1.5">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground">
          <Sparkles className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
          <span>HCI CS 310 · Real-User Monitoring &amp; Automated Friction Pattern Detection</span>
        </div>
        <p className="text-xs font-sans text-muted-foreground max-w-4xl leading-relaxed">
          Every statistic below is computed directly from actual client DOM event listeners attached to the browser.
          When students interact with questions or flashcards, the passive detector analyzes coordinate clicks,
          latency dwells, and scroll velocities to flag ergonomic issues without manual surveys.
        </p>
      </div>

      {/* Friction Indicator Metric Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Rage Clicks */}
        <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-status-danger font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
              RAGE CLICKS
            </span>
            <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
              Count: {frictionSummary.rageClicks}
            </span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
            {frictionSummary.rageClicks}
          </div>
          <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
            Triggers when a user clicks the same element &ge; 3 times in 600ms. Identifies latency or missing submission feedback.
          </p>
        </div>

        {/* Dead Clicks */}
        <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-status-warning font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
              <MousePointerClick className="w-4 h-4 shrink-0" aria-hidden="true" />
              DEAD CLICKS
            </span>
            <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
              Count: {frictionSummary.deadClicks}
            </span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
            {frictionSummary.deadClicks}
          </div>
          <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
            Clicks on non-interactive elements with no click handlers. Detects Norman’s false affordances in UI cards.
          </p>
        </div>

        {/* Excessive Scrolling */}
        <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-status-info font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              EXCESSIVE SCROLL
            </span>
            <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
              Count: {frictionSummary.excessiveScrolls}
            </span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
            {frictionSummary.excessiveScrolls}
          </div>
          <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
            Scroll velocity spikes &gt; 1,500 px/s. Indicates students hunting for buried or unformatted notes.
          </p>
        </div>

        {/* Quick Backs */}
        <div className="ink-frame-sm bg-card p-4 rounded-sm space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-cat-2 font-bold uppercase tracking-[0.08em] inline-flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              QUICK BACKS
            </span>
            <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
              Count: {frictionSummary.quickBacks}
            </span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
            {frictionSummary.quickBacks}
          </div>
          <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
            Immediate navigation retreats within 2s of landing. Measures high perceived cognitive difficulty.
          </p>
        </div>
      </div>

      {/* Live Interactive Friction Test Ground */}
      <div className="ink-frame bg-card p-5 rounded-sm space-y-4">
        <div className="border-b-2 border-frame pb-3">
          <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
            <MousePointer className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
            Live Friction Verification Sandbox
          </h2>
          <p className="text-xs font-sans text-muted-foreground mt-0.5 leading-relaxed">
            Test the actual event detection logic right now. Interacting with these elements triggers the real passive listeners.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Test Area 1: Dead Click Target */}
          <div className="border-2 border-frame bg-surface-deep p-4 rounded-sm space-y-2.5 min-w-0">
            <span className="ink-stamp bg-status-warning text-status-warning-foreground text-[10px] px-2 py-0.5 inline-flex items-center gap-1">
              <MousePointerClick className="w-3 h-3 shrink-0" aria-hidden="true" />
              TEST 1: UNCLICKABLE ELEMENT (DEAD CLICK)
            </span>
            <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
              Click the text container below. Because it is a static non-interactive element, the listener will register a real dead click.
            </p>
            <div className="p-3 border-2 border-dashed border-frame bg-card text-center select-none cursor-default text-foreground font-mono text-xs hover:border-status-warning rounded-sm transition-colors">
              [ Static Decorative Container — Click Me ]
            </div>
          </div>

          {/* Test Area 2: Rapid Clicking Target */}
          <div className="border-2 border-frame bg-surface-deep p-4 rounded-sm space-y-2.5 min-w-0">
            <span className="ink-stamp bg-status-danger text-status-danger-foreground text-[10px] px-2 py-0.5 inline-flex items-center gap-1">
              <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
              TEST 2: RAPID TAPPING (RAGE CLICK)
            </span>
            <p className="text-[11px] font-sans text-muted-foreground leading-relaxed">
              Tap the button below 3 or more times rapidly within 600ms to trigger a real rage click event.
            </p>
            <button
              type="button"
              className={cn(
                "ink-btn w-full py-2.5 px-4 bg-status-danger text-status-danger-foreground font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer",
                FOCUS_CLASS
              )}
            >
              Tap Rapidly (Rage Click Trigger)
            </button>
          </div>
        </div>
      </div>

      {/* Actual Recorded Quiz Runs History */}
      <RunHistoryTable actualRuns={actualRuns} />
    </div>
  )
}
