"use client"

import React from "react"
import { ArrowLeftRight, Flag, Map, Shuffle, Target } from "lucide-react"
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
    label: "STUDY TOOLKIT & PAPER FIRE",
    body: "Open Tools in the bottom dock to print HTML or PDF study sheets, browse the Encyclopedia, add questions, share decks, or customize Themes & Graphics. Build a continuous paper-fire streak across quizzes to unlock the secret Calm Charcoal theme at ×40.",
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
        Bite-Sized Doors, Milestones &amp; Custom Train
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Instead of dumping a hundred questions into one wall, the Adaptive Roadmap turns any syllabus into a winding treasure-map path of short sub-topic doors connected by milestones and calibrated to your readiness score.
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

      <div className="ink-frame-sm bg-card rounded-sm p-4 sm:p-5 border-l-4 border-l-accent flex items-start gap-3">
        <ArrowLeftRight className="w-4 h-4 text-status-info shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed min-w-0 flex-1">
          <strong className="font-mono text-foreground uppercase tracking-wider mr-1.5">
            Fast Navigation:
          </strong>
          Use <code className="bg-surface-deep border border-frame px-1.5 py-0.5 rounded-sm font-mono text-[11px] text-foreground">← All Subjects</code> to open the full catalog, tap the active deck title for the in-place <strong className="text-foreground">Quick Switcher</strong>, jump directly to your active door with <strong className="text-foreground">Current</strong>, open <strong className="text-foreground">Custom Train (Train)</strong> to drill any topic with time estimates, or open <strong className="text-foreground">Tools</strong> for exports, Encyclopedia, sharing, Study Check-In, and appearance settings.
        </p>
      </div>
    </section>
  )
}
