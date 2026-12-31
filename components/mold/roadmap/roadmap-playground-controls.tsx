"use client"

import React from "react"
import { cn } from "@/lib/utils"
import type { CategoryData, GameModeId } from "@/lib/mold-types"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const BUDGET_OPTIONS: ReadonlyArray<{ id: number | null; label: string }> = [
  { id: 5, label: "5 min" },
  { id: 15, label: "15 min" },
  { id: 30, label: "30 min" },
  { id: null, label: "Full Deck" },
]

const COUNT_OPTIONS = [10, 20, 30, 0] as const

export interface PlaygroundConfigBarProps {
  selectedMode: GameModeId
  activeBudget: number | null
  questionCount: number
  scopedQuestionCount: number
  totalQuestions: number
  selectedCategory: string | null
  categories: CategoryData[]
  timeLimitEnabled: boolean
  hintsEnabled: boolean
  onSelectBudget: (budget: number | null) => void
  onSelectCount: (count: number) => void
  onSelectCategory: (cat: string | null) => void
  onToggleTimeLimit: () => void
  onToggleHints: () => void
}

export function PlaygroundConfigBar({
  selectedMode,
  activeBudget,
  questionCount,
  scopedQuestionCount,
  totalQuestions,
  selectedCategory,
  categories,
  timeLimitEnabled,
  hintsEnabled,
  onSelectBudget,
  onSelectCount,
  onSelectCategory,
  onToggleTimeLimit,
  onToggleHints,
}: PlaygroundConfigBarProps) {
  const isFixedPoolMode = selectedMode === "full-revision" || selectedMode === "flashcards"
  const showTimerToggle =
    selectedMode === "speedrun" ||
    selectedMode === "blitz" ||
    selectedMode === "survival" ||
    selectedMode === "hardcore"
  const showHintsToggle = selectedMode !== "flashcards"

  return (
    <div className="bg-surface-deep border-2 border-frame rounded-sm p-3.5 space-y-3">
      {/* Quick Time Budget pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          I have…
        </span>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Study time budget">
          {BUDGET_OPTIONS.map((b) => {
            const active = activeBudget === b.id
            return (
              <button
                key={b.label}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectBudget(b.id)}
                className={cn(
                  "min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded-sm font-mono text-[11px] font-bold cursor-pointer transition-colors",
                  active
                    ? "ink-btn-gold"
                    : "ink-btn bg-card text-foreground hover:bg-secondary",
                  FOCUS_CLASS
                )}
              >
                {b.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Category + Question count row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-frame/25">
        <div className="space-y-1 min-w-0">
          <label
            htmlFor="playground-category"
            className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
          >
            Topic Scope
          </label>
          <select
            id="playground-category"
            value={selectedCategory ?? ""}
            onChange={(e) => onSelectCategory(e.target.value || null)}
            className={cn(
              "ink-input w-full min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 text-xs font-mono rounded-sm bg-card text-foreground",
              FOCUS_CLASS
            )}
          >
            <option value="">All Topics ({totalQuestions} Qs)</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.questionCount} Qs)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1 min-w-0">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            {isFixedPoolMode ? "Pool Size (Fixed by Mode)" : "Question Count"}
          </span>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Question count">
            {COUNT_OPTIONS.map((count) => {
              const active = !isFixedPoolMode && questionCount === count
              const label = count === 0 ? `All (${scopedQuestionCount})` : String(count)
              return (
                <button
                  key={count}
                  type="button"
                  disabled={isFixedPoolMode}
                  aria-pressed={active}
                  onClick={() => onSelectCount(count)}
                  className={cn(
                    "min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2.5 py-1 rounded-sm font-mono text-[11px] font-bold tabular-nums transition-colors",
                    isFixedPoolMode
                      ? "border-2 border-border bg-muted text-muted-foreground cursor-not-allowed"
                      : active
                        ? "ink-btn bg-foreground text-background"
                        : "ink-btn bg-card text-foreground hover:bg-secondary cursor-pointer",
                    FOCUS_CLASS
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Timer & Hints toggles */}
      {(showTimerToggle || showHintsToggle) && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-frame/25">
          {showTimerToggle && (
            <button
              type="button"
              aria-pressed={timeLimitEnabled}
              onClick={onToggleTimeLimit}
              className={cn(
                "min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded-sm font-mono text-[11px] font-bold cursor-pointer",
                timeLimitEnabled
                  ? "ink-btn bg-primary text-primary-foreground"
                  : "ink-btn bg-card text-foreground hover:bg-secondary",
                FOCUS_CLASS
              )}
            >
              Timer: {timeLimitEnabled ? "ON" : "OFF"}
            </button>
          )}
          {showHintsToggle && (
            <button
              type="button"
              aria-pressed={hintsEnabled}
              onClick={onToggleHints}
              className={cn(
                "min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded-sm font-mono text-[11px] font-bold cursor-pointer",
                hintsEnabled
                  ? "ink-btn bg-status-success text-status-success-foreground"
                  : "ink-btn bg-card text-foreground hover:bg-secondary",
                FOCUS_CLASS
              )}
            >
              Hints: {hintsEnabled ? "ON" : "OFF"}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
