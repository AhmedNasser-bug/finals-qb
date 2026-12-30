"use client"

import React from "react"
import Link from "next/link"
import { BarChart3, Crosshair, Dices, HelpCircle, Palette, Plus, Trophy } from "lucide-react"
import { cn } from "@/lib/utils"
import type { RoadmapIconStyle } from "@/lib/roadmap/roadmap-icons"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export const STYLE_ORDER: RoadmapIconStyle[] = ["mix", "mode", "weird"]
export const STYLE_LABELS: Record<RoadmapIconStyle, string> = {
  mix: "Mix",
  mode: "Mode",
  weird: "Weird",
}

interface RoadmapBottomDockProps {
  visible: boolean
  iconStyle: RoadmapIconStyle
  onScrollToActive: () => void
  onOpenVault: () => void
  onCycleStyle: () => void
  onReroll: () => void
  onOpenQuickForge: () => void
  onOpenModesDock: () => void
  onOpenTheme?: () => void
  onOpenAchievements?: () => void
  unlockedCount?: number
  totalAchievementsCount?: number
  onShowStats: () => void
  onReplayTour: () => void
}

export function RoadmapBottomDock({
  visible,
  iconStyle,
  onScrollToActive,
  onOpenVault,
  onCycleStyle,
  onReroll,
  onOpenQuickForge,
  onOpenModesDock,
  onOpenTheme,
  onOpenAchievements,
  unlockedCount,
  totalAchievementsCount,
  onShowStats,
  onReplayTour,
}: RoadmapBottomDockProps) {
  return (
    <div
      className={cn(
        "fixed bottom-3 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1rem)] transition-all duration-300",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="ink-frame-sm bg-card/95 backdrop-blur-sm rounded-sm">
        <div className="px-2 py-1.5 flex items-center gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden font-mono text-xs font-bold whitespace-nowrap">
          <button
            type="button"
            onClick={onScrollToActive}
            aria-label="Jump to current level"
            title="Jump to current active door"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <Crosshair className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Current</span>
          </button>
          <button
            type="button"
            onClick={onOpenVault}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] bg-primary text-primary-foreground border-2 border-frame shadow-[2px_2px_0_hsl(var(--shadow-ink))] hover:bg-primary/90 px-2.5 py-1 rounded-sm inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors", FOCUS_CLASS)}
          >
            Icons (16)
          </button>
          <button
            type="button"
            onClick={onCycleStyle}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center cursor-pointer shrink-0", FOCUS_CLASS)}
            title="Cycle Mix / Mode SVGs / Weird Doodles"
          >
            {STYLE_LABELS[iconStyle]}
          </button>
          <button
            type="button"
            onClick={onReroll}
            aria-label="Shuffle mood-matched icons"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] p-1.5 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <Dices className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenQuickForge}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Subject
          </button>
          <button
            type="button"
            onClick={onOpenModesDock}
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            Modes
          </button>
          {onOpenTheme && (
            <button
              type="button"
              onClick={onOpenTheme}
              aria-label="Switch color theme"
              title="Switch color theme (12 print editions)"
              className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Theme</span>
            </button>
          )}
          {onOpenAchievements && (
            <button
              type="button"
              onClick={onOpenAchievements}
              aria-label="Open achievements and secret unlocks"
              title="Achievements & Secret Unlocks"
              className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
            >
              <Trophy className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Trophies</span>
              {typeof unlockedCount === "number" && (
                <span className="text-[10px] font-mono tabular-nums px-1 py-0.5 rounded-sm bg-surface-deep border border-frame leading-none">
                  {unlockedCount}
                  {typeof totalAchievementsCount === "number" && totalAchievementsCount > 0
                    ? `/${totalAchievementsCount}`
                    : ""}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onShowStats}
            aria-label="Stats"
            title="Stats"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Stats</span>
          </button>
          <Link
            href="/analytics"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep text-muted-foreground hover:text-foreground inline-flex items-center justify-center shrink-0", FOCUS_CLASS)}
          >
            Lab
          </Link>
          <button
            type="button"
            onClick={onReplayTour}
            aria-label="Open 3-step roadmap tour"
            title="Replay 3-step tour"
            className={cn("min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] px-2 py-1 rounded-sm hover:bg-surface-deep inline-flex items-center justify-center gap-1 cursor-pointer shrink-0", FOCUS_CLASS)}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Tour</span>
          </button>
        </div>
      </div>
    </div>
  )
}
