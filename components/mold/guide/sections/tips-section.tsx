"use client"

import React from "react"
import { TIPS } from "@/lib/guide/guide-constants"
import { SectionHeader, type SectionProps } from "./shared"

export function TipsSection({ register }: SectionProps) {
  return (
    <section
      id="tips"
      ref={register("tips")}
      aria-labelledby="h-tips"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="12" title="TIPS & COGNITIVE HYGIENE" />
      <h2
        id="h-tips"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Socratic Strategies for Elite Retention
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Practical evidence-backed habits to maximize retention velocity and eliminate cognitive fatigue.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TIPS.map((tip) => (
          <div key={tip.label} className="ink-frame-sm bg-card rounded-sm p-5 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2 h-2 bg-primary border border-frame rounded-full shrink-0"
                aria-hidden="true"
              />
              <p className="font-mono text-xs font-bold text-foreground tracking-[0.14em] uppercase break-words">
                {tip.label}
              </p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed font-sans">
              {tip.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
