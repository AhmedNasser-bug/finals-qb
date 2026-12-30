"use client"

import React from "react"
import { Bell, EyeOff, Flame, Trophy } from "lucide-react"
import { SectionHeader, type SectionProps } from "./shared"

const ACHIEVEMENT_FEATURES = [
  {
    Icon: Bell,
    accent: "text-status-info",
    label: "LIVE UNLOCK TOASTS",
    body: "Archival stamp toast notifications slide in live the moment you earn a trophy — celebrating wins with zero modal clutter or keyboard interruption.",
  },
  {
    Icon: Flame,
    accent: "text-status-warning",
    label: "MID-RUN STREAK UNLOCKS",
    body: "Hit answer streaks mid-session to trigger instant momentum unlocks before the run even finishes, alongside end-of-run checks for accuracy, speedruns, and no-hints mastery.",
  },
  {
    Icon: EyeOff,
    accent: "text-status-danger",
    label: "SECRET RIDDLES & TEASERS",
    body: "Locked hidden trophies conceal their exact trigger behind cryptic riddles and teaser clues. Experiment with modes, pacing, and streak shields to uncover every secret.",
  },
  {
    Icon: Trophy,
    accent: "text-status-success",
    label: "TROPHIES & ACHIEVEMENT LOG",
    body: "Open the subject-scoped Achievement Log anytime via the Trophies button or panel to track unlocked / total progress, review earned dates, or run a two-step cache reset.",
  },
] as const

const TRIGGER_TYPES = [
  { code: "ACCURACY", desc: "Hit ≥90% or ≥97% accuracy on a finished run." },
  { code: "STREAK", desc: "Chain consecutive correct answers mid-run without a lapse." },
  { code: "SPEEDRUN", desc: "Beat the 5:00 clock under the target seconds threshold." },
  { code: "NO HINTS", desc: "Complete Hardcore or target mode with zero Socratic hints." },
  { code: "COVERAGE", desc: "Drill across multiple distinct categories inside a subject." },
  { code: "META", desc: "Unlock every other trophy in the deck to claim Grand Master." },
] as const

export function AchievementsSection({ register }: SectionProps) {
  return (
    <section
      id="achievements"
      ref={register("achievements")}
      aria-labelledby="h-achievements"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="05" title="ACHIEVEMENTS & TROPHIES" />
      <h2
        id="h-achievements"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Live Unlocks, Mid-Run Streaks &amp; Secret Riddles
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Every subject tracks its own independent trophy case in local storage — preventing cross-course collisions while rewarding precision, speed, streaks, and curiosity.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {ACHIEVEMENT_FEATURES.map(({ Icon, accent, label, body }) => (
          <div key={label} className="ink-frame-sm bg-card rounded-sm p-5 flex flex-col gap-2 min-w-0">
            <div className="flex items-center gap-2">
              <Icon className={`w-4 h-4 shrink-0 ${accent}`} aria-hidden="true" />
              <span className="font-mono text-xs font-bold text-foreground tracking-[0.14em] uppercase break-words">
                {label}
              </span>
            </div>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {body}
            </p>
          </div>
        ))}
      </div>

      <div className="ink-frame tex-surface-deep rounded-sm p-5 min-w-0">
        <p className="font-mono text-[10px] font-bold text-foreground tracking-[0.18em] uppercase mb-3">
          // COMMON TROPHY CONDITIONS
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TRIGGER_TYPES.map((item) => (
            <div key={item.code} className="bg-card border-2 border-frame rounded-sm p-3 min-w-0">
              <span className="ink-stamp inline-block bg-foreground text-background px-1.5 py-0.5 text-[9px] mb-1.5">
                {item.code}
              </span>
              <p className="font-sans text-xs text-muted-foreground leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
