"use client"

import type React from "react"
import { Terminal } from "lucide-react"
import { cn } from "@/lib/utils"
import { ANALYTICS_TABS, FOCUS_CLASS, type ActiveTab } from "./types"

interface DashboardTabsProps {
  activeTab: ActiveTab
  recentEventsCount: number
  selectedSubject: string
  subjectOptions: Array<{ id: string; name: string }>
  tabRefs: React.MutableRefObject<Partial<Record<ActiveTab, HTMLButtonElement | null>>>
  onSelectTab: (tab: ActiveTab) => void
  onTabKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => void
  onSelectSubject: (subjectId: string) => void
}

export function DashboardTabs({
  activeTab,
  recentEventsCount,
  selectedSubject,
  subjectOptions,
  tabRefs,
  onSelectTab,
  onTabKeyDown,
  onSelectSubject,
}: DashboardTabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-frame pb-4">
      <div
        role="tablist"
        aria-label="Analytics lab sections"
        className="flex flex-wrap items-center gap-1.5 bg-surface-deep border-2 border-frame p-1.5 rounded-sm"
      >
        {ANALYTICS_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el
              }}
              type="button"
              role="tab"
              id={`analytics-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`analytics-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => onTabKeyDown(e, index)}
              className={cn(
                "px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] rounded-sm border-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer tabular-nums whitespace-nowrap",
                isActive
                  ? "bg-primary text-primary-foreground border-frame"
                  : "bg-card text-foreground border-transparent hover:border-frame hover:bg-secondary",
                FOCUS_CLASS
              )}
            >
              {tab.isStream && <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              {tab.isStream ? `${tab.label} (${recentEventsCount})` : tab.label}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
        <label
          htmlFor="analytics-subject-filter"
          className="text-xs font-mono font-bold uppercase tracking-[0.1em] text-muted-foreground whitespace-nowrap"
        >
          Active Filter:
        </label>
        <select
          id="analytics-subject-filter"
          value={selectedSubject}
          onChange={(e) => onSelectSubject(e.target.value)}
          className={cn("ink-input text-xs font-mono font-bold px-3 py-1.5 max-w-full", FOCUS_CLASS)}
        >
          <option value="all">All Subjects (Combined)</option>
          {subjectOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
