"use client"

import React from "react"
import { Trophy } from "lucide-react"
import { cn } from "@/lib/utils"
import { SketchCard } from "@/components/mold/common/sketch-card"
import { InkTrophyMedalIllustration } from "@/components/mold/common/ink-illustrations"

interface AchievementDef {
  id: string
  title: string
  description: string
  unlockedAt: string | null
}

interface AchievementsPanelProps {
  unlockedCount: number
  totalAchievementsCount: number
  topAchievements: AchievementDef[]
  hasMoreAchievements: boolean
  totalCount: number
  onShowGallery: () => void
}

export function AchievementsPanel({
  unlockedCount,
  totalAchievementsCount,
  topAchievements,
  hasMoreAchievements,
  totalCount,
  onShowGallery,
}: AchievementsPanelProps) {
  return (
    <SketchCard as="section" surface="surface" radius="c" cornerTicks innerClassName="p-5 sm:p-6">
      <div className="flex items-center gap-2.5 mb-5 border-b-2 border-frame/25 pb-3">
        <InkTrophyMedalIllustration className="w-10 h-10 shrink-0" />
        <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase">
          ACHIEVED_OBJECTIVES
        </h2>
      </div>

      <div className="ink-frame-sm flex flex-col items-center py-5 px-4 bg-surface-deep rounded-sm mb-5 select-none">
        <div className="text-4xl sm:text-5xl font-serif font-black text-foreground leading-none tracking-tight tabular-nums">
          {unlockedCount}/{totalAchievementsCount}
        </div>
        <div className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2.5 py-0.5 mt-3">
          COMPLETED_SYLLABUS_SECTOR
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {topAchievements.map((ach) => {
          const isUnlocked = ach.unlockedAt !== null
          return (
            <div
              key={ach.id}
              className={cn(
                "p-3.5 rounded-sm flex items-center gap-3.5 transition-colors",
                isUnlocked
                  ? "ink-frame-sm bg-card text-foreground"
                  : "border-2 border-dashed border-frame/45 bg-surface-deep/60 text-muted-foreground"
              )}
            >
              <div
                className={cn(
                  "w-9 h-9 flex items-center justify-center border-2 rounded-sm shrink-0",
                  isUnlocked
                    ? "border-frame bg-primary text-primary-foreground"
                    : "border-frame/50 bg-card text-muted-foreground"
                )}
              >
                <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div
                  dir="auto"
                  className={cn(
                    "font-mono text-[10px] font-bold truncate uppercase tracking-[0.12em]",
                    isUnlocked ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {isUnlocked ? "✓ " : ""}
                  {/^[\x00-\x7F]+$/.test(ach.title) ? ach.title.replace(/\s+/g, "_") : ach.title}
                </div>
                <div
                  dir="auto"
                  className="font-sans text-xs text-muted-foreground line-clamp-2 break-words leading-snug mt-0.5"
                >
                  {ach.description}
                </div>
              </div>
            </div>
          )
        })}

        {hasMoreAchievements && (
          <button
            type="button"
            onClick={onShowGallery}
            className="ink-btn bg-card text-foreground hover:bg-secondary text-[10px] font-mono font-bold text-center w-full py-2.5 px-3 mt-1 uppercase tracking-[0.14em] rounded-sm focus-ring cursor-pointer tabular-nums"
          >
            View All {totalCount} Achievements →
          </button>
        )}
      </div>
    </SketchCard>
  )
}
