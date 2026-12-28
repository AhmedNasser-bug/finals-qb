"use client"

import { cn } from "@/lib/utils"

// Flame + Vertical Ascent hybrid streak visual

export type StreakTier = {
  min: number
  label: string
  colorClass: string
  glowClass: string
  bgClass: string
  baseBgClass: string
}

export const STREAK_TIERS: StreakTier[] = [
  { min: 0,   label: "SPARK",    colorClass: "text-status-warning", glowClass: "ink-frame-sm border-status-warning", bgClass: "bg-status-warning/15", baseBgClass: "bg-status-warning" },
  { min: 3,   label: "FLAME",    colorClass: "text-grade-c-plus",   glowClass: "ink-frame-sm border-grade-c-plus",   bgClass: "bg-grade-c-plus/15",   baseBgClass: "bg-grade-c-plus" },
  { min: 7,   label: "BLAZE",    colorClass: "text-status-danger",  glowClass: "ink-frame-sm border-status-danger",  bgClass: "bg-status-danger/15",  baseBgClass: "bg-status-danger" },
  { min: 14,  label: "INFERNO",  colorClass: "text-grade-f",        glowClass: "ink-frame-sm border-grade-f",        bgClass: "bg-grade-f/15",        baseBgClass: "bg-grade-f" },
  { min: 30,  label: "PHOENIX",  colorClass: "text-grade-b-plus",   glowClass: "ink-frame-sm border-grade-b-plus",   bgClass: "bg-grade-b-plus/15",   baseBgClass: "bg-grade-b-plus" },
  { min: 50,  label: "SOLAR",    colorClass: "text-grade-s-plus",   glowClass: "ink-frame-sm border-grade-s-plus",   bgClass: "bg-primary/15",        baseBgClass: "bg-primary" },
  { min: 100, label: "ETERNAL",  colorClass: "text-status-success", glowClass: "ink-frame-sm border-status-success", bgClass: "bg-status-success/15", baseBgClass: "bg-status-success" },
]

export function getStreakTier(streak: number): StreakTier {
  for (let i = STREAK_TIERS.length - 1; i >= 0; i--) {
    if (streak >= STREAK_TIERS[i].min) {
      return STREAK_TIERS[i]
    }
  }
  return STREAK_TIERS[0]
}

export function getNextMilestone(streak: number): number | null {
  for (const tier of STREAK_TIERS) {
    if (tier.min > streak) return tier.min
  }
  return null
}

interface StreakAscentProps {
  currentStreak: number
  bestStreak: number
  isAtRisk?: boolean // If true, make the flame flicker more intensely/look fragile
  className?: string
}

export function StreakAscent({ currentStreak, bestStreak, isAtRisk = false, className }: StreakAscentProps) {
  const currentTier = getStreakTier(currentStreak)
  const nextMilestone = getNextMilestone(currentStreak)

  // Render milestones for the vertical path
  const visibleMilestones = STREAK_TIERS.filter(t => t.min > 0 && t.min <= Math.max(nextMilestone || 100, 30))

  return (
    <div className={cn("ink-frame tex-surface relative flex flex-col items-center pt-6 px-4 pb-5 rounded-sm overflow-hidden", className)}>
      {/* The Central Path (Ascent Rule) */}
      <div className="absolute top-6 bottom-16 left-1/2 -translate-x-1/2 w-0 border-l-2 border-dashed border-frame/35 pointer-events-none" aria-hidden="true" />

      {/* Upcoming Milestone (Aspirational) */}
      {nextMilestone && (
        <div className="relative z-10 flex flex-col items-center mb-6">
          <div className="text-[10px] font-mono text-muted-foreground font-bold uppercase tracking-[0.16em] mb-2">
            UPCOMING MILESTONE
          </div>
          <div className="ink-frame-sm w-11 h-11 flex items-center justify-center rounded-sm bg-card text-foreground">
            <span className="font-mono text-sm font-bold tabular-nums">{nextMilestone}</span>
          </div>
          <div className="mt-2 text-xs font-mono font-bold uppercase tracking-[0.14em] text-foreground">
            {STREAK_TIERS.find(t => t.min === nextMilestone)?.label}
          </div>
          <div className="text-[10px] font-mono text-muted-foreground mt-0.5 tabular-nums">
            {nextMilestone - currentStreak} days remaining
          </div>
        </div>
      )}

      {/* Current Streak Node (Archival Flame Stamp) */}
      <div className="relative z-20 flex flex-col items-center my-5">
        {/* Decorative rising ink specks */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none" aria-hidden="true">
          {currentStreak > 0 && (
            <>
              <div className={cn("absolute top-1/2 left-[38%] w-2 h-2 rounded-full border border-frame particle-1", currentTier.baseBgClass)} />
              <div className={cn("absolute top-1/2 left-[62%] w-1.5 h-1.5 rounded-full border border-frame particle-2", currentTier.baseBgClass)} />
              <div className={cn("absolute top-1/2 left-[50%] w-2 h-2 rounded-full border border-frame particle-3", currentTier.baseBgClass)} />
            </>
          )}
        </div>

        <div
          className={cn(
            "relative w-28 h-24 flex flex-col items-center justify-center rounded-sm border-2 transition-colors duration-300",
            currentStreak > 0 ? cn(currentTier.glowClass, currentTier.bgClass) : "border-frame/50 bg-surface-deep",
            currentStreak > 0 && isAtRisk ? "border-dashed animate-flame-intense" : "border-solid",
            currentStreak > 0 && !isAtRisk ? "animate-flame" : ""
          )}
        >
          <span className="text-3xl font-mono font-bold leading-none mb-1.5 text-foreground tabular-nums">
            {currentStreak}
          </span>
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-foreground leading-none">
            DAY STREAK
          </span>
        </div>

        <div className="mt-4 text-center flex flex-col items-center gap-2">
          <div className={cn("text-lg font-serif font-black tracking-tight uppercase", currentTier.colorClass)}>
            {currentTier.label} RANK
          </div>
          {isAtRisk && (
            <div className="ink-stamp bg-status-danger text-status-danger-foreground text-[10px] px-2.5 py-0.5 flex items-center gap-1.5 justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-status-danger-foreground shrink-0" aria-hidden="true" />
              <span>! STREAK AT RISK</span>
            </div>
          )}
        </div>
      </div>

      {/* Conquered Milestones Below */}
      {visibleMilestones.some((tier) => tier.min <= currentStreak) && (
        <div className="relative z-10 flex flex-col items-center mt-4 mb-2 gap-4">
          {(() => {
            const result = []
            for (let i = visibleMilestones.length - 1; i >= 0; i--) {
              const tier = visibleMilestones[i]
              if (tier.min <= currentStreak) {
                result.push(
                  <div key={tier.min} className="flex flex-col items-center">
                    <div className={cn("w-8 h-8 flex items-center justify-center rounded-sm border-2 border-frame bg-card", tier.colorClass)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <div className="mt-1 text-[10px] font-mono font-bold text-foreground tabular-nums">
                      ✓ {tier.min} {tier.min === 1 ? "DAY" : "DAYS"} · {tier.label}
                    </div>
                  </div>
                )
              }
            }
            return result
          })()}
        </div>
      )}

      {/* Protected History Footer */}
      <div className="relative z-10 w-full mt-6 pt-3 border-t-2 border-frame/25 flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.14em]">
          HIGHEST ASCENT
        </span>
        <span className="ink-stamp bg-surface-deep text-foreground px-2 py-0.5 text-[10px] tabular-nums">
          {bestStreak} {bestStreak === 1 ? "DAY" : "DAYS"}
        </span>
      </div>
    </div>
  )
}
