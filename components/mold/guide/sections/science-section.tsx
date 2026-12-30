"use client"

import React from "react"
import { CITATIONS } from "@/lib/guide/guide-constants"
import { SectionHeader, type SectionProps } from "./shared"

const PILLARS = [
  {
    code: "01 // EBBINGHAUS EXPONENTIAL DECAY",
    formula: "R(t) = exp(-t / S)",
    body: "Retention probability R decays exponentially with time t over memory stability S (days). Without spaced retrieval, 70% of encoded concepts are purged within 24 hours.",
  },
  {
    code: "02 // SUPERMEMO SM-2 INTERVAL EXPANSION",
    formula: "I(n) = I(n-1) × EF",
    body: "Successful active retrievals stretch interval I by the Ease Factor EF (default 2.5). Consecutive recalls expand intervals from 1d → 3d → 7d → 16d → 35d.",
  },
  {
    code: "03 // COGNITIVE HESITATION INDEX (CHI)",
    formula: "q_adj = max(1, q - ⌊Δt / 7000ms⌋)",
    body: "Sub-millisecond decision latency Δt tracking. Hesitating over 7,000ms discounts recall score q, preventing the illusion of competence.",
  },
] as const

export function ScienceSection({ register }: SectionProps) {
  return (
    <section
      id="the-science"
      ref={register("the-science")}
      aria-labelledby="h-science"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="06" title="THE SCIENCE" />
      <h2
        id="h-science"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Mathematical Foundations of Human Memory
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        FINALIST replaces intuition and subjective ratings with rigorous mathematical modeling of human memory consolidation.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {PILLARS.map((pillar) => (
          <div key={pillar.code} className="ink-frame-sm bg-card rounded-sm p-5 flex flex-col gap-3 min-w-0">
            <div className="font-mono text-[10px] text-status-warning tracking-[0.14em] uppercase font-bold">
              {pillar.code}
            </div>
            <div className="bg-surface-deep p-3 border-2 border-frame rounded-sm font-mono text-xs font-bold text-foreground text-center overflow-x-auto tabular-nums whitespace-nowrap">
              {pillar.formula}
            </div>
            <p className="font-sans text-xs text-muted-foreground leading-relaxed flex-1">
              {pillar.body}
            </p>
          </div>
        ))}
      </div>

      <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-[0.16em] mb-4">
        // PEER-REVIEWED CITATIONS &amp; EVIDENCE
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CITATIONS.map((c) => (
          <div
            key={c.title}
            className="ink-frame-sm bg-card border-l-4 border-l-primary rounded-sm p-5 flex flex-col gap-2.5 min-w-0"
          >
            <div>
              <p className="font-mono text-xs font-bold text-foreground tracking-wider uppercase mb-0.5 break-words">
                {c.title}
              </p>
              <p className="font-mono text-[10px] text-muted-foreground tracking-[0.12em]">
                {c.authors} <span className="text-foreground" aria-hidden="true">·</span> {c.year}
              </p>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed font-sans flex-1">
              {c.finding}
            </p>
            <div className="pt-2 border-t border-border">
              <span className="font-mono text-[10px] font-bold text-foreground tracking-[0.12em] uppercase break-words">
                {c.journal}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
