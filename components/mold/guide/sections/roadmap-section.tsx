"use client"

import React from "react"
import { ArrowLeftRight, Flag, Map, Shuffle, Sparkles, Target } from "lucide-react"
import { SectionHeader, type SectionProps } from "./shared"

const ROADMAP_PILLARS = [
  {
    Icon: Map,
    accent: "text-status-info",
    label: "5–6Q SUB-TOPIC DOORS",
    body: "Every category is split into focused 5–6 question sub-topic levels (legacy decks without subcategories are auto-sliced into balanced Bloom chunks), keeping each run fast and approachable.",
  },
  {
    Icon: Target,
    accent: "text-status-success",
    label: "ANTI-CHEESE UNLOCKS",
    body: "Advancing past a door requires answering at least 80% of its questions with ≥60% accuracy — guaranteeing progression reflects real recall instead of accidental forfeits.",
  },
  {
    Icon: Flag,
    accent: "text-status-warning",
    label: "MILESTONES & FINAL GATE",
    body: "Clear every sub-topic door in a category to complete its Category Milestone. Finish the course by beating the Final Exam Gate at ≥80% accuracy to crown the roadmap.",
  },
  {
    Icon: Shuffle,
    accent: "text-status-danger",
    label: "TWITCHY ICONS & TOOLS",
    body: "Open Tools in the bottom dock to print HTML or PDF study sheets, browse the Encyclopedia, add questions, share decks, switch themes or sound, and customize door art with 16 archival icons, mood shuffles, and style modes.",
  },
] as const

const GOAL_PRESETS = [
  {
    name: "FINALS PREP",
    badge: "BALANCED",
    desc: "Mixes targeted warm-ups, category milestone bosses, and a full mock final exam.",
  },
  {
    name: "CONCEPT",
    badge: "CALM FIRST",
    desc: "Leads with untimed mastery drills and spaced flashcards before introducing clock pressure.",
  },
  {
    name: "QUICK DRILL",
    badge: "FAST PACE",
    desc: "Packs bite-sized blitz and rapid-fire runs ideal for tight revision windows.",
  },
] as const

export function RoadmapSection({ register }: SectionProps) {
  return (
    <section
      id="roadmap"
      ref={register("roadmap")}
      aria-labelledby="h-roadmap"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="03" title="ADAPTIVE ROADMAP" />
      <h2
        id="h-roadmap"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Bite-Sized Doors, Milestones &amp; Goal Presets
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Instead of dumping a hundred questions into one wall, the Adaptive Roadmap turns any syllabus into a winding path of short sub-topic doors calibrated to your study goal and real-time readiness score.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {ROADMAP_PILLARS.map(({ Icon, accent, label, body }) => (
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

      <div className="ink-frame tex-surface-deep rounded-sm p-5 mb-6 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
          <p className="font-mono text-[10px] font-bold text-foreground tracking-[0.18em] uppercase">
            // STUDY GOAL PRESETS (TOP BAR CYCLE)
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {GOAL_PRESETS.map((preset) => (
            <div key={preset.name} className="bg-card border-2 border-frame rounded-sm p-3.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="font-mono text-xs font-bold text-foreground">{preset.name}</span>
                <span className="ink-stamp bg-secondary text-foreground px-1.5 py-0.5 text-[9px]">
                  {preset.badge}
                </span>
              </div>
              <p className="font-sans text-xs text-muted-foreground leading-snug">{preset.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="ink-frame-sm bg-card rounded-sm p-4 sm:p-5 border-l-4 border-l-primary flex items-start gap-3">
        <ArrowLeftRight className="w-4 h-4 text-status-info shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed min-w-0 flex-1">
          <strong className="font-mono text-foreground uppercase tracking-wider mr-1.5">
            Fast Navigation:
          </strong>
          Use <code className="bg-surface-deep border border-frame px-1.5 py-0.5 rounded-sm font-mono text-[11px] text-foreground">← All Subjects</code> to open the full catalog, tap the active deck title for the in-place <strong className="text-foreground">Quick Switcher</strong>, jump directly to your active door with <strong className="text-foreground">Current</strong>, open <strong className="text-foreground">Free Play (Modes)</strong> to launch any of the 7 modes with time estimates, or open <strong className="text-foreground">Tools</strong> for exports, Encyclopedia, sharing, Study Check-In, and appearance settings.
        </p>
      </div>
    </section>
  )
}
