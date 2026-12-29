"use client"

import React from "react"
import { ArrowLeft, Flame, RefreshCw, Repeat, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { StudyGoalPreset } from "@/lib/mold-types"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export const PRESET_ORDER: StudyGoalPreset[] = ["finals_prep", "concept_journey", "quick_drill"]
export const PRESET_LABELS: Record<StudyGoalPreset, string> = {
  finals_prep: "Finals Prep",
  concept_journey: "Concept",
  quick_drill: "Quick Drill",
  full_revision: "Full Revision",
}

interface QuickSwitchCourse {
  id: string
  name: string
  count: number
}

interface RoadmapTopBarProps {
  hudVisible: boolean
  subjectId: string
  subjectName: string
  preset: StudyGoalPreset
  dayStreak: number
  readinessPct: number
  completedCount: number
  totalCount: number
  completedMilestones: number
  totalMilestones: number
  showSubjectPopover: boolean
  quickSwitchCourses: QuickSwitchCourse[]
  onChangeSubject: () => void
  onToggleSubjectPopover: () => void
  onCloseSubjectPopover: () => void
  onQuickSwitch: (courseId: string) => void
  onCyclePreset: () => void
  onSwitchCohortA: () => void
}

export function RoadmapTopBar({
  hudVisible,
  subjectId,
  subjectName,
  preset,
  dayStreak,
  readinessPct,
  completedCount,
  totalCount,
  completedMilestones,
  totalMilestones,
  showSubjectPopover,
  quickSwitchCourses,
  onChangeSubject,
  onToggleSubjectPopover,
  onCloseSubjectPopover,
  onQuickSwitch,
  onCyclePreset,
  onSwitchCohortA,
}: RoadmapTopBarProps) {
  return (
    <div
      className={cn(
        "sticky top-2 z-40 relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 transition-all duration-300 mb-4 sm:mb-6",
        hudVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onChangeSubject}
            aria-label="Back to All Subjects"
            className={cn(
              "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0",
              FOCUS_CLASS
            )}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>All Subjects</span>
          </button>

          <button
            type="button"
            aria-expanded={showSubjectPopover}
            aria-haspopup="menu"
            onClick={onToggleSubjectPopover}
            className={cn(
              "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] flex-1 min-w-0 sm:flex-none sm:max-w-[220px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
              FOCUS_CLASS
            )}
            title="Deck summary & quick switch"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary border border-frame shrink-0" aria-hidden="true" />
            <span className="truncate">{subjectName}</span>
            <span className="text-muted-foreground shrink-0 ml-auto sm:ml-0" aria-hidden="true">▾</span>
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onCyclePreset}
            className={cn(
              "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap",
              FOCUS_CLASS
            )}
            title="Click to cycle study goal preset"
          >
            <Sparkles className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
            <span>{PRESET_LABELS[preset]}</span>
            <RefreshCw className="w-3 h-3 text-muted-foreground shrink-0" aria-hidden="true" />
          </button>

          <div className="flex sm:hidden items-center gap-1.5">
            <div className="ink-frame-sm bg-card/95 backdrop-blur-sm min-h-[44px] px-2.5 py-1 rounded-sm font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
              <span className="inline-flex items-center gap-1 text-foreground">
                <Flame className="w-3.5 h-3.5 text-status-danger" aria-hidden="true" />
                {dayStreak}D
              </span>
              <span className="text-muted-foreground" aria-hidden="true">·</span>
              <span className="text-status-success">{readinessPct}%</span>
            </div>

            <button
              type="button"
              onClick={onSwitchCohortA}
              aria-label="Switch to Classic 7-Mode Grid (Control A)"
              className={cn(
                "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] min-w-[44px] px-2.5 py-1 rounded-sm font-mono text-[11px] font-bold inline-flex items-center justify-center cursor-pointer",
                FOCUS_CLASS
              )}
              title="Compare against Classic 7-Mode Grid (Control A)"
            >
              <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-2 shrink-0">
        <div className="ink-frame-sm bg-card/95 backdrop-blur-sm min-h-[32px] px-3 py-1.5 rounded-sm font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex items-center gap-1 text-foreground">
            <Flame className="w-3.5 h-3.5 text-status-danger" aria-hidden="true" />
            {dayStreak}D
          </span>
          <span className="text-muted-foreground" aria-hidden="true">·</span>
          <span className="text-status-success">{readinessPct}%</span>
        </div>

        <button
          type="button"
          onClick={onSwitchCohortA}
          aria-label="Switch to Classic 7-Mode Grid (Control A)"
          className={cn(
            "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[32px] min-w-[32px] px-2.5 py-1.5 rounded-sm font-mono text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap",
            FOCUS_CLASS
          )}
          title="Compare against Classic 7-Mode Grid (Control A)"
        >
          <Repeat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Classic (A)</span>
        </button>
      </div>

      {showSubjectPopover && (
        <div
          role="menu"
          aria-label="Course overview and quick switcher"
          className="absolute top-full left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] ink-frame bg-card rounded-sm p-3.5 z-[60] space-y-3 animate-ink-snap"
        >
          <div className="flex items-start justify-between gap-2 border-b border-frame/30 pb-2">
            <div className="min-w-0">
              <p className="font-serif font-bold text-sm text-foreground leading-tight break-words">
                {subjectName}
              </p>
              <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                {completedCount}/{totalCount} steps · {completedMilestones}/{totalMilestones} milestones
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseSubjectPopover}
              aria-label="Close deck menu"
              className={cn(
                "min-w-[44px] min-h-[44px] sm:min-w-[28px] sm:min-h-[28px] inline-flex items-center justify-center p-1 text-muted-foreground hover:text-foreground cursor-pointer",
                FOCUS_CLASS
              )}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1 max-h-52 overflow-y-auto">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground px-1">
              Quick Switch Deck
            </p>
            {quickSwitchCourses.map((c) => {
              const active = c.id === subjectId
              return (
                <button
                  key={c.id}
                  type="button"
                  role="menuitem"
                  onClick={() => onQuickSwitch(c.id)}
                  className={cn(
                    "w-full text-left min-h-[44px] sm:min-h-0 px-2 py-1.5 rounded-sm font-mono text-xs flex items-center justify-between gap-2 cursor-pointer",
                    active
                      ? "bg-primary text-primary-foreground font-bold"
                      : "hover:bg-surface-deep text-foreground",
                    FOCUS_CLASS
                  )}
                >
                  <span className="truncate">{c.name}</span>
                  <span className="text-[10px] opacity-80 shrink-0">{c.count} Qs</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onCloseSubjectPopover()
              onChangeSubject()
            }}
            className={cn(
              "ink-btn-gold w-full min-h-[44px] sm:min-h-[36px] py-2 px-3 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.1em] cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Open Full Subject Library →
          </button>
        </div>
      )}
    </div>
  )
}
