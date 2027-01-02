"use client"

import React from "react"
import { ArrowLeft, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { getPaperFireStage } from "@/lib/game/paper-fire"
import { PaperFireIcon } from "@/components/mold/common/paper-fire-icon"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface QuickSwitchCourse {
  id: string
  name: string
  count: number
}

interface RoadmapTopBarProps {
  hudVisible: boolean
  subjectId: string
  subjectName: string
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
}

export function RoadmapTopBar({
  hudVisible,
  subjectId,
  subjectName,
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
}: RoadmapTopBarProps) {
  const streakStage = getPaperFireStage(dayStreak)

  return (
    <div
      className={cn(
        "sticky top-2 z-40 relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 transition-all duration-300 mb-4 sm:mb-6",
        hudVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <button
          type="button"
          data-tour-target="all-subjects"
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
            "ink-btn bg-card/95 backdrop-blur-sm text-foreground min-h-[44px] sm:min-h-[32px] flex-1 min-w-0 sm:flex-none sm:max-w-[260px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
            FOCUS_CLASS
          )}
          title="Deck summary & quick switch"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-accent border border-frame shrink-0" aria-hidden="true" />
          <span className="truncate">{subjectName}</span>
          <span className="text-muted-foreground shrink-0 ml-auto sm:ml-0" aria-hidden="true">▾</span>
        </button>
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0">
        <div className="ink-frame-sm bg-card/95 backdrop-blur-sm min-h-[40px] sm:min-h-[32px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-flex items-center gap-1 text-foreground tabular-nums">
            <PaperFireIcon stage={streakStage} className="w-4 h-4 shrink-0" />
            {dayStreak}D
          </span>
          <span className="text-muted-foreground" aria-hidden="true">·</span>
          <span className="text-status-success tabular-nums">{readinessPct}%</span>
        </div>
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
                      ? "bg-accent text-accent-foreground font-bold"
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
