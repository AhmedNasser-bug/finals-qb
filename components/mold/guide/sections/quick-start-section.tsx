"use client"

import React from "react"
import { SectionHeader, type SectionProps } from "./shared"

const QUICK_START_STEPS = [
  {
    num: "01",
    title: "Forge, Load, or Switch a Subject",
    body: "Launch a pre-loaded course, tap + Subject for the 3-step Quick Subject Forge, or open the full AI Import Wizard with automatic subcategorization. Switch courses anytime via ← All Subjects or the in-place Quick Switcher in the roadmap top bar.",
    badge: "FORGE",
  },
  {
    num: "02",
    title: "Follow Unit 01 or Open Custom Train",
    body: "Every subject starts with a focused 3-step mastery arc: Flashcards → Practice → Survival Test, followed by bite-sized Bloom-ordered doors. Tap Custom Train (Train) in the bottom dock anytime to train on any topic with live time estimates (5 min, 15 min, 30 min, or Full Deck). Print/export sheets, Encyclopedia, Share, Study Check-In, and Theme controls live inside Tools.",
    badge: "CONFIGURE",
  },
  {
    num: "03",
    title: "Engage in Active Recall",
    body: "Answer scenario-based MCQs or drill flashcards with keyboard shortcuts [1–4], [Enter], and [H]. Socratic hints nudge your reasoning without spoiling the answer, while live achievement toasts reward streaks mid-run.",
    badge: "ENGAGE",
  },
  {
    num: "04",
    title: "Inspect Cognitive Telemetry",
    body: "Review your letter grade (S+ to F), decision latency, accuracy %, and diagnostic error log on the Results Screen. Unlock new roadmap doors by answering ≥80% of the door's questions at ≥60% accuracy.",
    badge: "ANALYZE",
  },
  {
    num: "05",
    title: "Lock In Spaced Retrieval",
    body: "Return daily to check the 2D Retention Heatmap and roadmap readiness %. Review Due Soon and Critical items before they cross the lapse threshold to cement durable long-term recall.",
    badge: "MASTER",
  },
] as const

export function QuickStartSection({ register }: SectionProps) {
  return (
    <section
      id="quick-start"
      ref={register("quick-start")}
      aria-labelledby="h-quickstart"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="02" title="QUICK START" />
      <h2
        id="h-quickstart"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Five-Step Protocol to Complete Mastery
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        From a fresh syllabus to S+ grade proficiency. Follow this streamlined workflow for every exam subject or technical deck:
      </p>

      <div className="space-y-4">
        {QUICK_START_STEPS.map((step) => (
          <div
            key={step.num}
            className="ink-frame-sm bg-card rounded-sm p-4 sm:p-5 flex gap-3 sm:gap-4 min-w-0"
          >
            <div className="shrink-0 w-9 h-9 bg-foreground text-background border-2 border-frame rounded-sm flex items-center justify-center">
              <span className="font-mono text-xs font-bold tabular-nums">{step.num}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-xs font-bold text-foreground tracking-wider uppercase break-words">
                  {step.title}
                </span>
                <span className="ink-stamp bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px]">
                  {step.badge}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                {step.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
