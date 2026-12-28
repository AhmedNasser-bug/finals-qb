"use client"

import React, { createContext, useContext, useState, useMemo } from "react"
import { Check, Target, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SetupConfig, CategoryData, Question } from "@/lib/mold-types"
import {
  getRecallabilityColor,
  computeCategoryRecallabilities,
  type RecallabilityStyle,
} from "@/lib/game/recallability"

const QUESTION_COUNT_OPTIONS = [10, 20, 30, 0] // 0 = all

const RECALL_TIER_STYLES: Record<
  RecallabilityStyle["tier"],
  { topBorder: string; badgeClass: string; textClass: string; symbol: string }
> = {
  mastered: {
    topBorder: "border-t-4 border-t-status-success",
    badgeClass: "bg-status-success text-status-success-foreground border-frame",
    textClass: "text-status-success",
    symbol: "✓",
  },
  good: {
    topBorder: "border-t-4 border-t-status-info",
    badgeClass: "bg-status-info text-status-info-foreground border-frame",
    textClass: "text-status-info",
    symbol: "●",
  },
  developing: {
    topBorder: "border-t-4 border-t-status-warning",
    badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
    textClass: "text-status-warning",
    symbol: "!",
  },
  critical: {
    topBorder: "border-t-4 border-t-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    textClass: "text-status-danger",
    symbol: "!",
  },
}

// ─── Compound Component Context ──────────────────────────────────────────────

interface ConfigControlsContextValue {
  config: SetupConfig
  onChange: (patch: Partial<SetupConfig>) => void
}

const ConfigControlsContext = createContext<ConfigControlsContextValue | null>(null)

function useConfigControls() {
  const ctx = useContext(ConfigControlsContext)
  if (!ctx) {
    throw new Error("ConfigControls subcomponents must be used inside <ConfigControls>")
  }
  return ctx
}

// ─── Main Compound Component ──────────────────────────────────────────────────

export function ConfigControls({
  config,
  onChange,
  children,
}: {
  config: SetupConfig
  onChange: (patch: Partial<SetupConfig>) => void
  children: React.ReactNode
}) {
  const handlePresetDefault = () => {
    onChange({
      timeLimitEnabled: true,
      hintsEnabled: false,
      questionCount: 20,
    })
  }

  const handlePresetMastery = () => {
    onChange({
      timeLimitEnabled: false,
      hintsEnabled: false,
      questionCount: 0,
    })
  }

  const handlePresetSpeedDrill = () => {
    onChange({
      timeLimitEnabled: true,
      hintsEnabled: false,
      questionCount: 10,
    })
  }

  return (
    <ConfigControlsContext.Provider value={{ config, onChange }}>
      <div className="flex flex-col gap-4 p-4 sm:p-5 rounded-sm border-2 border-frame bg-card">
        {/* Quick parameter toolbar with one-tap presets */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-frame/25 flex-wrap gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Parameters // Presets
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handlePresetDefault}
              title="Default preset: Timer ON, Hints OFF, 20 questions"
              aria-label="Set parameters to standard default preset"
              className="text-[10px] font-mono font-bold tracking-[0.12em] text-foreground hover:bg-foreground hover:text-background transition-colors focus-ring px-2.5 py-1 rounded-sm border-2 border-frame bg-surface-deep cursor-pointer"
            >
              DEFAULT
            </button>
            <button
              type="button"
              onClick={handlePresetMastery}
              title="Mastery preset: Timer OFF, Hints OFF, All questions"
              aria-label="Set parameters to untimed mastery preset covering all questions"
              className="text-[10px] font-mono font-bold tracking-[0.12em] text-foreground hover:bg-status-success hover:text-status-success-foreground hover:border-status-success transition-colors focus-ring px-2.5 py-1 rounded-sm border-2 border-frame bg-surface-deep cursor-pointer"
            >
              MASTERY
            </button>
            <button
              type="button"
              onClick={handlePresetSpeedDrill}
              title="Speed Drill preset: Timer ON, Hints OFF, 10 questions"
              aria-label="Set parameters to rapid 10-question speed drill preset"
              className="text-[10px] font-mono font-bold tracking-[0.12em] text-foreground hover:bg-status-danger hover:text-status-danger-foreground hover:border-status-danger transition-colors focus-ring px-2.5 py-1 rounded-sm border-2 border-frame bg-surface-deep cursor-pointer"
            >
              SPEED DRILL
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {children}
        </div>
      </div>
    </ConfigControlsContext.Provider>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

export function TimeLimitToggle() {
  const { config, onChange } = useConfigControls()
  return (
    <ConfigRow
      label="Time Limit"
      description={config.timeLimitEnabled ? "Global countdown active" : "No timer pressure"}
    >
      <Toggle
        checked={config.timeLimitEnabled}
        onChange={(v) => onChange({ timeLimitEnabled: v })}
        activeLabel="ON"
        inactiveLabel="OFF"
        ariaLabel="Toggle Time Limit"
        title={config.timeLimitEnabled ? "Disable time limit pressure" : "Enable countdown time limit"}
      />
    </ConfigRow>
  )
}

export function HintSystemToggle() {
  const { config, onChange } = useConfigControls()
  return (
    <ConfigRow
      label="Hint System"
      description={config.hintsEnabled ? "Hints available per question" : "No hints — pure recall"}
    >
      <Toggle
        checked={config.hintsEnabled}
        onChange={(v) => onChange({ hintsEnabled: v })}
        activeLabel="ON"
        inactiveLabel="OFF"
        ariaLabel="Toggle Hint System"
        title={config.hintsEnabled ? "Turn off hints for maximum score" : "Enable hints during questions"}
      />
    </ConfigRow>
  )
}

export function QuestionCountGroup({ options = QUESTION_COUNT_OPTIONS }: { options?: number[] }) {
  const { config, onChange } = useConfigControls()
  return (
    <ConfigRow
      label="Question Count"
      description="Number of questions to pull per session"
    >
      <div className="flex flex-wrap items-center gap-1.5 justify-end" role="group" aria-label="Question Count Options">
        {options.map((n) => {
          const isPressed = config.questionCount === n
          return (
            <button
              type="button"
              key={n}
              onClick={() => onChange({ questionCount: n })}
              aria-pressed={isPressed}
              aria-label={`${n === 0 ? "All available" : n} questions`}
              title={`Set question limit to ${n === 0 ? "all available" : n} questions`}
              className={cn(
                "px-3 py-2 text-xs font-mono tabular-nums rounded-sm transition-colors focus-ring min-w-[44px] min-h-[44px] cursor-pointer",
                isPressed
                  ? "ink-frame-sm bg-foreground text-background font-bold"
                  : "border-2 border-frame/50 text-foreground bg-surface-deep hover:border-frame hover:bg-card"
              )}
            >
              {n === 0 ? "ALL" : n}
            </button>
          )
        })}
      </div>
    </ConfigRow>
  )
}

export function RevisionNote() {
  return (
    <p
      role="status"
      aria-live="polite"
      className="text-xs font-sans text-foreground py-2.5 px-3 leading-relaxed border-2 border-frame border-l-4 border-l-status-info bg-surface-deep rounded-sm"
    >
      Full Revision uses all{" "}
      <span className="font-semibold">questions in strict canonical order.</span>{" "}
      No parameter overrides available.
    </p>
  )
}

// Bind subcomponents statically
ConfigControls.TimeLimit = TimeLimitToggle
ConfigControls.HintSystem = HintSystemToggle
ConfigControls.QuestionCount = QuestionCountGroup
ConfigControls.RevisionNote = RevisionNote

// ─── Category Selection with Search & Live Filter ─────────────────────────────

export interface CategorySelectorSectionProps {
  config: SetupConfig
  onChange: (patch: Partial<SetupConfig>) => void
  categories: CategoryData[]
  questions?: Question[]
  subjectId?: string
}

export function CategorySelectorSection({
  config,
  onChange,
  categories,
  questions = [],
  subjectId = "",
}: CategorySelectorSectionProps) {
  const [filterQuery, setFilterQuery] = useState("")

  const recallabilityMap = useMemo(() => {
    return computeCategoryRecallabilities(questions, subjectId, categories)
  }, [questions, subjectId, categories])

  const filteredCategories = useMemo(() => {
    if (!filterQuery.trim()) return categories
    const q = filterQuery.toLowerCase()
    return categories.filter((c) => c.name.toLowerCase().includes(q))
  }, [categories, filterQuery])

  const totalQuestions = useMemo(
    () => categories.reduce((s, c) => s + c.questionCount, 0),
    [categories]
  )

  const overallAverageRecall = useMemo(() => {
    if (categories.length === 0) return 50
    const sum = categories.reduce((acc, c) => acc + (recallabilityMap[c.id] ?? 50), 0)
    return Math.round(sum / categories.length)
  }, [categories, recallabilityMap])

  const activeCategoryName = useMemo(() => {
    if (!config.selectedCategory) return "All Categories"
    const found = categories.find((c) => c.id === config.selectedCategory)
    return found ? found.name : "All Categories"
  }, [categories, config.selectedCategory])

  return (
    <div className="flex flex-col gap-3 pt-3 border-t-2 border-frame/25">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs font-mono tracking-[0.16em] text-status-success uppercase font-bold flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Target Sector</span>
          </p>
          <span
            className="ink-stamp text-[10px] px-2 py-0.5 bg-status-success text-status-success-foreground border-frame"
            role="status"
            aria-live="polite"
          >
            Active: {activeCategoryName}
          </span>
        </div>

        {/* Quick Category Filter Input (if > 3 categories) */}
        {categories.length > 3 && (
          <div className="relative">
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search sectors..."
              aria-label="Search practice categories"
              title="Filter categories by name"
              className="ink-input px-3 py-1.5 pr-8 text-xs font-mono placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none focus-ring w-full sm:w-48"
            />
            {filterQuery && (
              <button
                type="button"
                onClick={() => setFilterQuery("")}
                aria-label="Clear category search"
                title="Clear category search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Generous padding prevents overflow-y-auto from clipping ink-frame-sm shadows and focus rings */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[320px] overflow-y-auto p-1.5 pb-2.5 pr-2.5 -mx-1.5">
        {(!filterQuery.trim() || "all categories".includes(filterQuery.trim().toLowerCase())) && (
          <CategoryTile
            id={null}
            name="All Categories"
            questionCount={totalQuestions}
            selected={config.selectedCategory === null}
            recallabilityPct={overallAverageRecall}
            onSelect={() => onChange({ selectedCategory: null })}
          />
        )}
        {filteredCategories.map((cat) => (
          <CategoryTile
            key={cat.id}
            id={cat.id}
            name={cat.name}
            questionCount={cat.questionCount}
            selected={config.selectedCategory === cat.id}
            recallabilityPct={recallabilityMap[cat.id] ?? 50}
            onSelect={() => onChange({ selectedCategory: cat.id })}
          />
        ))}
        {filteredCategories.length === 0 && (
          <div
            className="col-span-2 sm:col-span-3 p-4 text-center text-xs font-mono text-muted-foreground border-2 border-dashed border-frame/50 bg-surface-deep rounded-sm"
            role="status"
            aria-live="polite"
          >
            No matching sectors found for &ldquo;{filterQuery}&rdquo;.
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Shared Base UI Blocks ───────────────────────────────────────────────────

export function ConfigRow({
  label,
  description,
  children,
}: {
  label: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <span className="text-base font-bold text-foreground font-serif tracking-tight leading-snug break-words">
          {label}
        </span>
        <span className="text-xs text-muted-foreground font-sans leading-relaxed">
          {description}
        </span>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  activeLabel,
  inactiveLabel,
  ariaLabel,
  title,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  activeLabel: string
  inactiveLabel: string
  ariaLabel?: string
  title?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={checked}
      title={title || (checked ? `Active: ${activeLabel}` : `Inactive: ${inactiveLabel}`)}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-sm text-xs font-mono tracking-[0.12em] transition-colors duration-150 focus-ring min-h-[44px] min-w-[82px] justify-center cursor-pointer",
        checked
          ? "ink-frame-sm bg-foreground text-background font-bold"
          : "border-2 border-frame/60 bg-surface-deep text-foreground hover:border-frame hover:bg-card"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "w-2.5 h-2.5 rounded-full transition-colors shrink-0 border border-frame/40",
          checked ? "bg-primary border-background/40" : "bg-muted-foreground"
        )}
      />
      {checked ? activeLabel : inactiveLabel}
    </button>
  )
}

export interface CategoryTileProps {
  id: string | null
  name: string
  questionCount: number
  selected: boolean
  recallabilityPct?: number
  onSelect: () => void
}

export function CategoryTile({
  name,
  questionCount,
  selected,
  recallabilityPct = 50,
  onSelect,
}: CategoryTileProps) {
  const recallStyle = getRecallabilityColor(recallabilityPct)
  const tierStyle = RECALL_TIER_STYLES[recallStyle.tier]

  const ariaLabel = `Category: ${name}, ${questionCount} questions, ${recallabilityPct}% recallability (${recallStyle.label}). ${
    selected ? "Currently selected sector filter." : "Click to select sector."
  }`

  const titleTooltip = `Filter practice pool to ${name} (${questionCount} questions) — ${recallabilityPct}% Recallability [${recallStyle.label}]`

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={ariaLabel}
      title={titleTooltip}
      className={cn(
        "ink-frame-sm flex flex-col gap-2.5 p-3.5 rounded-sm text-left transition-colors duration-150 focus-ring min-h-[96px] justify-between group relative cursor-pointer",
        selected
          ? "border-t-4 border-t-status-success bg-status-success/10 text-foreground shadow-ink"
          : cn("bg-card text-foreground hover:bg-surface-deep", tierStyle.topBorder)
      )}
    >
      <div className="flex items-start justify-between gap-2 w-full">
        <span className="text-sm font-bold leading-snug text-pretty font-serif text-foreground min-w-0 flex-1 break-words">
          {name}
        </span>
        {selected ? (
          <span
            className="ink-stamp inline-flex items-center justify-center bg-status-success text-status-success-foreground border-frame p-0.5 shrink-0"
            aria-hidden="true"
          >
            <Check className="w-3 h-3" />
          </span>
        ) : (
          <span
            className={cn(
              "ink-stamp text-[9px] px-1.5 py-0.5 tabular-nums shrink-0",
              tierStyle.badgeClass
            )}
            title={`Retention: ${recallabilityPct}%`}
          >
            {recallabilityPct}%
          </span>
        )}
      </div>

      <div
        className={cn(
          "flex items-center justify-between gap-2 w-full pt-1.5 border-t-2",
          selected ? "border-frame/40" : "border-frame/20"
        )}
      >
        <span
          className={cn(
            "text-xs font-mono tabular-nums",
            selected ? "text-foreground font-bold" : "text-muted-foreground"
          )}
        >
          {questionCount} qs
        </span>
        <span
          className={cn(
            "text-[9px] font-mono font-bold uppercase tracking-[0.1em] inline-flex items-center gap-1",
            selected ? "text-foreground" : tierStyle.textClass
          )}
        >
          {!selected && <span aria-hidden="true">{tierStyle.symbol}</span>}
          <span>{selected ? `${recallabilityPct}% RECALL` : recallStyle.label}</span>
        </span>
      </div>
    </button>
  )
}
