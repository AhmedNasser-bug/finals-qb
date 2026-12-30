"use client"

import React from "react"
import {
  BarChart3,
  Crosshair,
  Gamepad2,
  Plus,
  SlidersHorizontal,
  Trophy,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { RoadmapIconStyle } from "@/lib/roadmap/roadmap-icons"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const DOCK_BTN_CLASS =
  "min-h-[46px] min-w-[46px] sm:min-h-[34px] sm:min-w-[32px] px-1.5 sm:px-2.5 py-1 rounded-sm hover:bg-surface-deep text-foreground inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer shrink-0 transition-colors"

const LABEL_CLASS =
  "text-[9px] leading-none tracking-tight sm:text-xs sm:leading-normal sm:tracking-normal"

export const STYLE_ORDER: RoadmapIconStyle[] = ["mix", "mode", "weird"]
export const STYLE_LABELS: Record<RoadmapIconStyle, string> = {
  mix: "Mix",
  mode: "Mode",
  weird: "Weird",
}

interface RoadmapBottomDockProps {
  visible: boolean
  onScrollToActive: () => void
  onOpenPlayground: () => void
  onOpenQuickForge: () => void
  onOpenAchievements?: () => void
  unlockedCount?: number
  totalAchievementsCount?: number
  onShowStats: () => void
  onOpenTools: () => void
}

export function RoadmapBottomDock({
  visible,
  onScrollToActive,
  onOpenPlayground,
  onOpenQuickForge,
  onOpenAchievements,
  unlockedCount,
  totalAchievementsCount,
  onShowStats,
  onOpenTools,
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
        <div className="px-1 sm:px-2 py-1.5 flex items-center gap-0.5 sm:gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden font-mono font-bold whitespace-nowrap">
          <button
            type="button"
            onClick={onScrollToActive}
            aria-label="Focus current roadmap level"
            title="Scroll to and open current active door"
            className={cn(DOCK_BTN_CLASS, FOCUS_CLASS)}
          >
            <Crosshair className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-status-warning shrink-0" aria-hidden="true" />
            <span className={LABEL_CLASS}>Current</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlayground}
            aria-label="Open Free-Play Playground (all 7 modes)"
            title="Free-Play Playground — all 7 modes with time estimates"
            className={cn(DOCK_BTN_CLASS, FOCUS_CLASS)}
          >
            <Gamepad2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-status-info shrink-0" aria-hidden="true" />
            <span className={cn(LABEL_CLASS, "sm:hidden")}>Modes</span>
            <span className={cn(LABEL_CLASS, "hidden sm:inline")}>Playground</span>
          </button>

          <button
            type="button"
            onClick={onOpenQuickForge}
            aria-label="Create or import a subject"
            title="Create or import a subject"
            className={cn(DOCK_BTN_CLASS, FOCUS_CLASS)}
          >
            <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span className={LABEL_CLASS}>Subject</span>
          </button>

          {onOpenAchievements && (
            <button
              type="button"
              onClick={onOpenAchievements}
              aria-label="Open achievements and secret unlocks"
              title="Achievements & Secret Unlocks"
              className={cn("relative", DOCK_BTN_CLASS, FOCUS_CLASS)}
            >
              <Trophy className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-status-warning shrink-0" aria-hidden="true" />
              <span className={LABEL_CLASS}>Trophies</span>
              {typeof unlockedCount === "number" && (
                <span className="hidden sm:inline text-[10px] font-mono tabular-nums px-1 py-0.5 rounded-sm bg-surface-deep border border-frame leading-none">
                  {unlockedCount}
                  {typeof totalAchievementsCount === "number" && totalAchievementsCount > 0
                    ? `/${totalAchievementsCount}`
                    : ""}
                </span>
              )}
              {typeof unlockedCount === "number" && unlockedCount > 0 && (
                <span
                  aria-hidden="true"
                  className="sm:hidden absolute top-0.5 right-0.5 text-[9px] font-mono tabular-nums leading-none px-1 py-0.5 rounded-sm bg-surface-deep border border-frame"
                >
                  {unlockedCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onShowStats}
            aria-label="Stats"
            title="Stats"
            className={cn(DOCK_BTN_CLASS, FOCUS_CLASS)}
          >
            <BarChart3 className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span className={LABEL_CLASS}>Stats</span>
          </button>

          <button
            type="button"
            onClick={onOpenTools}
            aria-label="Open Study Tools"
            title="Tools — Print, Export, Encyclopedia, Share, Theme, Icons, Sound"
            className={cn(DOCK_BTN_CLASS, FOCUS_CLASS)}
          >
            <SlidersHorizontal className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span className={LABEL_CLASS}>Tools</span>
          </button>
        </div>
      </div>
    </div>
  )
}
