"use client"

import React from "react"
import { ShieldCheck, Terminal } from "lucide-react"
import { SectionHeader, type SectionProps } from "./shared"

const OVERVIEW_METRICS = [
  { val: "7", label: "STUDY MODES", desc: "Engineered for each retention phase" },
  { val: "100%", label: "LOCAL-FIRST", desc: "Runs & decks live in your browser" },
  { val: "0 ms", label: "SESSION LATENCY", desc: "Instant localStorage runtime" },
  { val: "ZERO-PII", label: "STUDY LAB", desc: "Optional anonymous learning metrics" },
] as const

export function OverviewSection({ register }: SectionProps) {
  return (
    <section
      id="overview"
      ref={register("overview")}
      aria-labelledby="h-overview"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="01" title="OVERVIEW" />
      <h2
        id="h-overview"
        className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Mastery Through Desirable Difficulty.
      </h2>
      <p className="text-muted-foreground text-base leading-relaxed max-w-3xl mb-8 font-sans">
        FINALIST is an archival-grade active recall console built on peer-reviewed cognitive science: SuperMemo SM-2 spaced repetition, bite-sized adaptive roadmaps, and real-time latency telemetry. Everything runs local-first right in your browser with instant session speed and no required account.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {OVERVIEW_METRICS.map(({ val, label, desc }) => (
          <div
            key={label}
            className="ink-frame-sm bg-card text-foreground rounded-sm p-4 flex flex-col gap-1.5 min-w-0"
          >
            <span className="font-mono text-[10px] font-bold text-muted-foreground tracking-[0.16em] uppercase break-words">
              {label}
            </span>
            <span className="font-mono text-2xl sm:text-3xl font-bold text-foreground tabular-nums leading-none">
              {val}
            </span>
            <span className="font-sans text-xs text-muted-foreground leading-snug">
              {desc}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="ink-frame-sm tex-surface-deep rounded-sm p-5 border-l-4 border-l-primary font-sans text-sm text-foreground flex items-start gap-3">
          <Terminal className="w-4 h-4 text-status-warning shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1 leading-relaxed">
            <span className="ink-stamp inline-block bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] mr-2 align-middle">
              PHILOSOPHY
            </span>
            FINALIST rejects passive highlighting and rote re-reading. By forcing your brain to reconstruct memory traces under calibrated cognitive pressure, retention rises dramatically and exam hesitation fades.
          </div>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-5 border-l-4 border-l-status-info font-sans text-sm text-foreground flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-status-info shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1 leading-relaxed">
            <span className="ink-stamp inline-block bg-status-info text-status-info-foreground px-1.5 py-0.5 text-[10px] mr-2 align-middle">
              PRIVACY &amp; DATA
            </span>
            Your subjects, run history, flashcards, trophies, and theme preferences stay strictly local in browser storage. An optional Study Lab analytics stream records only anonymous, zero-PII aggregate events (scores, elapsed time, hints count, and milestone completion — never names, emails, or question text) to evaluate learning gains.
          </div>
        </div>
      </div>
    </section>
  )
}
