"use client"

import React, { useEffect, useState } from "react"
import { Flashcard } from "@/lib/types/mold-types"
import { RetentionMap, CardRetentionState } from "@/lib/telemetry/telemetry-types"
import {
  deriveCategoryRetentionSummaries,
  createInitialCardState,
} from "@/lib/telemetry/retention-kernel"
import { RetentionBadge } from "./retention-badge"
import { cn } from "@/lib/utils"
import { Brain, Flame, Zap, Info, Filter, X } from "lucide-react"

interface MemoryHeatmapProps {
  cards: Flashcard[]
  retentionMap: RetentionMap
  subjectId: string
  onStartDrill: (strategy: "SMART_ADAPTIVE" | "DUE_ONLY" | "CRITICAL_ONLY", category?: string) => void
  onClose?: () => void
}

export function MemoryHeatmap({
  cards,
  retentionMap,
  subjectId,
  onStartDrill,
  onClose,
}: MemoryHeatmapProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [hoveredCard, setHoveredCard] = useState<CardRetentionState | null>(null)

  // Capture-phase Escape dismissal prevents parent bubble listeners from racing when closing the drawer
  useEffect(() => {
    if (!onClose) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [onClose])

  const summaries = deriveCategoryRetentionSummaries(cards, retentionMap)

  const totalCards = cards.length
  const totalDue = Object.values(retentionMap).filter(
    (s) => s.urgencyLevel === "DUE" || s.urgencyLevel === "APPROACHING_DECAY"
  ).length
  const totalCritical = Object.values(retentionMap).filter(
    (s) => s.urgencyLevel === "CRITICAL_LAPSED"
  ).length
  const totalMastered = Object.values(retentionMap).filter(
    (s) => s.urgencyLevel === "MASTERED"
  ).length

  const overallMasteryPct =
    totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0

  const filteredCards =
    selectedCategory === "all"
      ? cards
      : cards.filter((c) => (c.category || "_general") === selectedCategory)

  return (
    <div className="ink-frame bg-card rounded-sm p-4 sm:p-5 space-y-5 animate-fade-in text-foreground min-w-0">
      {/* Header Well */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-frame/20 pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-foreground shrink-0" aria-hidden="true" />
            <h3 className="font-serif text-lg sm:text-xl font-black tracking-tight text-foreground">
              Cognitive Retention Heatmap
            </h3>
          </div>
          <p className="text-xs font-sans text-muted-foreground mt-1">
            Real-time Ebbinghaus decay matrix &amp; SM-2 memory half-life tracking.
          </p>
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-2 flex-wrap">
          {totalCritical > 0 && (
            <button
              type="button"
              onClick={() => onStartDrill("CRITICAL_ONLY", selectedCategory === "all" ? undefined : selectedCategory)}
              className="ink-btn px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] bg-status-danger text-status-danger-foreground rounded-sm flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">DRILL CRITICAL ({totalCritical})</span>
            </button>
          )}

          {totalDue > 0 && (
            <button
              type="button"
              onClick={() => onStartDrill("DUE_ONLY", selectedCategory === "all" ? undefined : selectedCategory)}
              className="ink-btn px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] bg-card border-status-warning text-status-warning hover:bg-status-warning hover:text-status-warning-foreground rounded-sm flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">DRILL DUE ({totalDue})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onStartDrill("SMART_ADAPTIVE", selectedCategory === "all" ? undefined : selectedCategory)}
            className="ink-btn-primary px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            SMART REVIEW ALL
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close retention heatmap"
              title="Close retention heatmap (Esc)"
              className="ink-btn px-2.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] bg-card hover:bg-secondary text-foreground rounded-sm flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>ESC</span>
            </button>
          )}
        </div>
      </div>

      {/* Aggregate Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 font-mono text-center">
        <div className="ink-frame-sm p-3 bg-surface-deep rounded-sm min-w-0">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">Retention Rate</div>
          <div className="text-xl font-bold text-status-success tabular-nums mt-0.5">{overallMasteryPct}%</div>
        </div>
        <div className="ink-frame-sm p-3 bg-surface-deep rounded-sm min-w-0">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">Due for Review</div>
          <div className="text-xl font-bold text-status-warning tabular-nums mt-0.5">{totalDue}</div>
        </div>
        <div className="ink-frame-sm p-3 bg-surface-deep rounded-sm min-w-0">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">Lapsed Memory</div>
          <div className="text-xl font-bold text-status-danger tabular-nums mt-0.5">{totalCritical}</div>
        </div>
        <div className="ink-frame-sm p-3 bg-surface-deep rounded-sm min-w-0">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">Total Deck Items</div>
          <div className="text-xl font-bold text-foreground tabular-nums mt-0.5">{totalCards}</div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[11px] font-mono font-bold text-muted-foreground uppercase tracking-[0.12em] flex items-center gap-1 mr-1">
          <Filter className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>TOPIC:</span>
        </span>
        <button
          type="button"
          aria-pressed={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em] rounded-sm tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            selectedCategory === "all"
              ? "ink-btn-primary"
              : "ink-btn bg-card hover:bg-secondary text-foreground"
          )}
        >
          ALL ({totalCards})
        </button>
        {summaries.map((sum) => (
          <button
            type="button"
            key={sum.category}
            aria-pressed={selectedCategory === sum.category}
            onClick={() => setSelectedCategory(sum.category)}
            className={cn(
              "px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em] rounded-sm tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              selectedCategory === sum.category
                ? "ink-btn-primary"
                : "ink-btn bg-card hover:bg-secondary text-foreground"
            )}
          >
            {sum.category} ({sum.totalCards})
          </button>
        ))}
      </div>

      {/* Interactive 2D Study Map Matrix Grid */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-muted-foreground">
          <span>DECK RETENTION CELLS (HOVER OR FOCUS FOR HALF-LIFE)</span>
          <div className="flex items-center gap-3 flex-wrap text-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-foreground text-background border border-frame text-[10px] font-bold leading-none" aria-hidden="true">✓</span>
              <span>Known</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-primary text-primary-foreground border border-frame text-[10px] font-bold leading-none" aria-hidden="true">!</span>
              <span>Review</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-status-danger text-status-danger-foreground border border-frame text-[10px] font-bold leading-none" aria-hidden="true">✕</span>
              <span>Lapsed</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-card text-muted-foreground border border-frame/50 text-[10px] font-bold leading-none" aria-hidden="true">·</span>
              <span>Unseen</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 p-3 bg-surface-deep border-2 border-frame rounded-sm">
          {filteredCards.map((card) => {
            const state =
              retentionMap[card.id] || createInitialCardState(card, subjectId)

            let cellClasses = "bg-card text-muted-foreground border-2 border-frame/50 hover:border-frame hover:text-foreground"
            let cellSymbol = "·"
            let stateLabel = "Unseen"

            if (state.urgencyLevel === "MASTERED") {
              cellClasses = "bg-foreground text-background border-2 border-frame hover:border-primary"
              cellSymbol = "✓"
              stateLabel = "Known"
            } else if (state.urgencyLevel === "APPROACHING_DECAY") {
              cellClasses = "bg-primary text-primary-foreground border-2 border-frame font-bold hover:border-foreground"
              cellSymbol = "!"
              stateLabel = "Review — expiring soon"
            } else if (state.urgencyLevel === "DUE") {
              cellClasses = "bg-primary text-primary-foreground border-2 border-frame font-bold hover:border-foreground"
              cellSymbol = "!"
              stateLabel = "Review due"
            } else if (state.urgencyLevel === "CRITICAL_LAPSED") {
              cellClasses = "bg-status-danger text-status-danger-foreground border-2 border-frame font-bold hover:border-foreground"
              cellSymbol = "✕"
              stateLabel = "Critical lapsed"
            }

            const metricText = state.lastReviewedAt
              ? `${Math.round(state.currentRetrievability * 100)}% R`
              : "NEW"

            return (
              <button
                type="button"
                key={card.id}
                onMouseEnter={() => setHoveredCard(state)}
                onMouseLeave={() => setHoveredCard(null)}
                onFocus={() => setHoveredCard(state)}
                onBlur={() => setHoveredCard(null)}
                onClick={() => onStartDrill("SMART_ADAPTIVE", card.category)}
                aria-label={`${card.term}: ${stateLabel}, ${state.lastReviewedAt ? `${Math.round(state.currentRetrievability * 100)}% retrievability` : "not yet reviewed"}. Click to drill ${card.category || "general"}.`}
                className={cn(
                  "p-2 rounded-sm flex flex-col justify-between items-start text-left transition-colors duration-150 min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  cellClasses
                )}
              >
                <div className="flex items-center justify-between gap-1 w-full min-w-0">
                  <span dir="auto" className="text-[10px] font-mono font-bold truncate min-w-0">
                    {card.term}
                  </span>
                  <span className="shrink-0 font-mono font-bold text-xs leading-none" aria-hidden="true">
                    {cellSymbol}
                  </span>
                </div>
                <div className="text-[10px] font-mono tabular-nums mt-1">
                  {metricText}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Hover / Focus Inspection Inspector */}
      {hoveredCard ? (
        <div className="ink-frame-sm p-3 bg-surface-deep rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono animate-fade-in min-w-0">
          <div className="min-w-0">
            <div className="font-bold text-foreground flex items-center gap-2 flex-wrap">
              <span dir="auto" className="break-words">{hoveredCard.term}</span>
              <RetentionBadge
                urgency={hoveredCard.urgencyLevel}
                retrievability={hoveredCard.currentRetrievability}
              />
            </div>
            <p dir="auto" className="text-muted-foreground font-sans text-xs mt-1 line-clamp-1 break-words">
              {hoveredCard.definition}
            </p>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap text-[11px] text-muted-foreground whitespace-nowrap tabular-nums">
            <div>
              Stability (S): <span className="text-foreground font-bold">{hoveredCard.stability}d</span>
            </div>
            <div>
              Interval: <span className="text-foreground font-bold">{hoveredCard.intervalDays}d</span>
            </div>
            <div>
              Lapses: <span className="text-foreground font-bold">{hoveredCard.lapses}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Hover or focus any retention cell to inspect Ebbinghaus memory stability and lapse history.</span>
        </div>
      )}
    </div>
  )
}
