"use client"

import React from "react"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  Check,
  Clock,
  ExternalLink,
  ShieldCheck,
  Terminal,
} from "lucide-react"

export type { SectionId } from "@/lib/guide/guide-constants"
export { TOC_ITEMS, GAME_MODES, CITATIONS, GRADES, TIPS } from "@/lib/guide/guide-constants"
import type { SectionId } from "@/lib/guide/guide-constants"
import { GAME_MODES, CITATIONS, GRADES, TIPS } from "@/lib/guide/guide-constants"
import { gradeColor, type LetterGrade } from "@/lib/types/mold-types"

export interface SectionProps {
  register: (id: SectionId) => (el: HTMLElement | null) => void
  highlightText?: string
}

const TORN_EDGE_PATH =
  "M0,14 L120,4 L260,18 L410,6 L570,19 L740,5 L910,17 L1080,6 L1260,18 L1440,8"

const MODE_DIFF_CLASSES: Record<string, string> = {
  SPEEDRUN: "text-status-warning",
  BLITZ: "text-status-warning",
  HARDCORE: "text-status-danger",
  SURVIVAL: "text-status-danger",
  PRACTICE: "text-muted-foreground",
  "FULL REVISION": "text-status-info",
  FLASHCARDS: "text-status-success",
}

// ─── Helper Components ────────────────────────────────────────────────────────

export function HingeDivider({
  variant = "section",
  className,
}: {
  variant?: "hero" | "section"
  className?: string
}) {
  if (variant === "hero") {
    return (
      <svg
        className={cn("hinge-divider pointer-events-none select-none", className)}
        viewBox="0 0 1440 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={`${TORN_EDGE_PATH} L1440,24 L0,24 Z`}
          fill="hsl(var(--background))"
        />
        <path
          d={TORN_EDGE_PATH}
          fill="none"
          stroke="hsl(var(--frame-border))"
          strokeWidth="2.5"
        />
      </svg>
    )
  }

  return (
    <svg
      className={cn("hinge-divider mt-0 pointer-events-none select-none", className)}
      viewBox="0 0 1440 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={`${TORN_EDGE_PATH} L1440,14 L1260,24 L1080,12 L910,23 L740,11 L570,24 L410,12 L260,24 L120,10 L0,20 Z`}
        fill="hsl(var(--surface-deep))"
      />
      <path
        d={TORN_EDGE_PATH}
        fill="none"
        stroke="hsl(var(--frame-border))"
        strokeWidth="1.75"
      />
    </svg>
  )
}

export function SectionHeader({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      <span className="ink-stamp inline-flex items-center bg-foreground text-background px-2.5 py-0.5 text-[10px] shrink-0 tabular-nums">
        SECTION {num}
      </span>
      <span className="font-mono text-xs font-bold text-foreground tracking-[0.18em] uppercase break-words min-w-0">
        {title}
      </span>
      <div
        className="hidden sm:block flex-1 h-[2px] bg-frame/25 min-w-[2rem]"
        aria-hidden="true"
      />
    </div>
  )
}

// ─── Section Components ───────────────────────────────────────────────────────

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
        FINALIST MOLD V2 is a high-fidelity learning console engineered on peer-reviewed cognitive science: spaced repetition, active retrieval, and real-time latency telemetry. Packaged in a zero-tracking, 100% offline-first engine with zero cloud latency.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { val: "7", label: "STUDY MODES", desc: "Engineered for each retention phase" },
          { val: "100%", label: "OFFLINE FIRST", desc: "Zero cloud dependencies" },
          { val: "0 ms", label: "NETWORK LATENCY", desc: "Instant localStorage runtime" },
          { val: "0 B", label: "TRACKING DATA", desc: "100% privacy & local storage" },
        ].map(({ val, label, desc }) => (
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

      <div className="ink-frame-sm tex-surface-deep rounded-sm p-5 border-l-4 border-l-primary font-sans text-sm text-foreground flex items-start gap-3">
        <Terminal className="w-4 h-4 text-status-warning shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 flex-1 leading-relaxed">
          <span className="ink-stamp inline-block bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] mr-2 align-middle">
            PHILOSOPHY
          </span>
          FINALIST rejects passive highlighting and rote re-reading. By forcing your brain to reconstruct memory traces under calibrated cognitive pressure, retention doubles and exam anxiety drops to zero.
        </div>
      </div>
    </section>
  )
}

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
        From zero knowledge to S+ grade proficiency. Follow this streamlined workflow for every exam syllabus or technical subject:
      </p>

      <div className="space-y-4">
        {[
          {
            num: "01",
            title: "Load or Import a Subject",
            body: "Choose from pre-loaded subjects (e.g., Theory of Computation, Data Structures & Algorithms, Robotics) or click IMPORT to generate a custom syllabus JSON via the 5-Step AI Wizard.",
            badge: "IMPORT",
          },
          {
            num: "02",
            title: "Calibrate Mode & Parameters",
            body: "Select a game mode suited to your current study phase. Configure time limits, Socratic hint availability, question counts, and category filters.",
            badge: "CONFIGURE",
          },
          {
            num: "03",
            title: "Engage in Active Recall",
            body: "Answer scenario-based MCQs or drill flashcards. Use keyboard shortcuts [1-4] or [Enter]. Request Socratic hints when blocked to stimulate reasoning without spoiling answers.",
            badge: "ENGAGE",
          },
          {
            num: "04",
            title: "Analyze Cognitive Telemetry",
            body: "Review your letter grade (S+ to F), decision latency, accuracy %, and error diagnostic logs in the Results Screen. Copy the performance summary to clipboard.",
            badge: "ANALYZE",
          },
          {
            num: "05",
            title: "Spaced Retrieval Consolidation",
            body: "Return daily to inspect the 2D Retention Heatmap. Review decaying nodes before they drop below the 75% stability threshold to lock in permanent retention.",
            badge: "MASTER",
          },
        ].map((step) => (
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

export function GameModesSection({ register }: SectionProps) {
  return (
    <section
      id="game-modes"
      ref={register("game-modes")}
      aria-labelledby="h-gamemodes"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="03" title="GAME MODES" />
      <h2
        id="h-gamemodes"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        The 7 Game Modes Matrix
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Each mode targets a distinct cognitive stress vector: time pressure, difficulty filtering, endurance, or targeted topic repair.
      </p>

      <div className="ink-frame bg-card rounded-sm overflow-x-auto mb-8">
        <table className="w-full min-w-[600px] text-left border-collapse" role="table">
          <thead>
            <tr className="bg-foreground text-background border-b-2 border-frame">
              <th className="py-3 px-4 font-mono text-[10px] font-bold text-background tracking-[0.15em] uppercase">
                MODE
              </th>
              <th className="py-3 px-4 font-mono text-[10px] font-bold text-background tracking-[0.15em] uppercase">
                TIME LIMIT
              </th>
              <th className="py-3 px-4 font-mono text-[10px] font-bold text-background tracking-[0.15em] uppercase">
                DIFFICULTY
              </th>
              <th className="py-3 px-4 font-mono text-[10px] font-bold text-background tracking-[0.15em] uppercase">
                TARGET OBJECTIVE
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-border">
            {GAME_MODES.map((row, i) => (
              <tr
                key={row.mode}
                className={cn(
                  "transition-colors hover:bg-secondary",
                  i % 2 === 0 ? "bg-card" : "bg-surface-deep"
                )}
              >
                <td className="py-3.5 px-4 font-mono text-xs font-bold text-foreground whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 bg-primary border border-frame rounded-full shrink-0"
                      aria-hidden="true"
                    />
                    <span>{row.mode}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-foreground tabular-nums whitespace-nowrap">
                  {row.limit}
                </td>
                <td
                  className={cn(
                    "py-3.5 px-4 font-mono text-xs font-bold whitespace-nowrap",
                    MODE_DIFF_CLASSES[row.mode] ?? "text-foreground"
                  )}
                >
                  {row.diff}
                </td>
                <td className="py-3.5 px-4 text-xs text-muted-foreground font-sans leading-relaxed">
                  <span className="font-bold text-foreground">{row.bestFor}</span> — {row.desc}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function ScienceSection({ register }: SectionProps) {
  return (
    <section
      id="the-science"
      ref={register("the-science")}
      aria-labelledby="h-science"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="04" title="THE SCIENCE" />
      <h2
        id="h-science"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Mathematical Foundations of Human Memory
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        FINALIST replaces intuition and subjective ratings with rigorous mathematical modeling of human memory consolidation.
      </p>

      {/* 3 Core Mathematical Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="ink-frame-sm bg-card rounded-sm p-5 flex flex-col gap-3 min-w-0">
          <div className="font-mono text-[10px] text-status-warning tracking-[0.14em] uppercase font-bold">
            01 // EBBINGHAUS EXPONENTIAL DECAY
          </div>
          <div className="bg-surface-deep p-3 border-2 border-frame rounded-sm font-mono text-xs sm:text-sm font-bold text-foreground text-center overflow-x-auto tabular-nums">
            R(t) = exp(-t / S)
          </div>
          <p className="font-sans text-xs text-muted-foreground leading-relaxed flex-1">
            Retention probability R decays exponentially with time t over memory stability S (days). Without spaced retrieval, 70% of encoded concepts are purged within 24 hours.
          </p>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-5 flex flex-col gap-3 min-w-0">
          <div className="font-mono text-[10px] text-status-warning tracking-[0.14em] uppercase font-bold">
            02 // SUPERMEMO SM-2 INTERVAL EXPANSION
          </div>
          <div className="bg-surface-deep p-3 border-2 border-frame rounded-sm font-mono text-xs sm:text-sm font-bold text-foreground text-center overflow-x-auto tabular-nums">
            I(n) = I(n-1) × EF
          </div>
          <p className="font-sans text-xs text-muted-foreground leading-relaxed flex-1">
            Successful active retrievals stretch interval I by the Ease Factor EF (default 2.5). Consecutive recalls expand intervals from 1d → 3d → 7d → 16d → 35d.
          </p>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-5 flex flex-col gap-3 min-w-0">
          <div className="font-mono text-[10px] text-status-warning tracking-[0.14em] uppercase font-bold">
            03 // COGNITIVE HESITATION INDEX (CHI)
          </div>
          <div className="bg-surface-deep p-3 border-2 border-frame rounded-sm font-mono text-xs font-bold text-foreground text-center overflow-x-auto tabular-nums whitespace-nowrap">
            q_adj = max(1, q - ⌊Δt / 7000ms⌋)
          </div>
          <p className="font-sans text-xs text-muted-foreground leading-relaxed flex-1">
            Sub-millisecond decision latency Δt tracking. Hesitating over 7,000ms discounts recall score q, preventing the illusion of competence.
          </p>
        </div>
      </div>

      {/* Research Citations */}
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

export function ScoringSection({ register }: SectionProps) {
  return (
    <section
      id="scoring"
      ref={register("scoring")}
      aria-labelledby="h-scoring"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="05" title="SCORING & PERFORMANCE GRADES" />
      <h2
        id="h-scoring"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        S+ Grade Thresholds &amp; XP Formula
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Accuracy is calculated strictly across answered questions:{" "}
        <code className="bg-surface-deep border border-frame px-1.5 py-0.5 rounded-sm text-foreground font-mono text-xs font-bold break-words">
          accuracy = correct ÷ (correct + wrong)
        </code>
        . Unanswered/skipped questions do not penalize your accuracy ratio.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <div className="ink-frame bg-card rounded-sm min-w-0">
          <div className="px-5 py-3 border-b-2 border-frame bg-foreground text-background">
            <p className="font-mono text-[10px] text-background tracking-[0.18em] uppercase font-bold">
              LETTER GRADE CALIBRATION MATRIX
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[360px] text-left border-collapse" role="table">
              <thead>
                <tr className="border-b-2 border-frame text-[10px] font-mono font-bold text-foreground uppercase tracking-[0.12em] bg-surface-deep">
                  <th className="py-2.5 px-4">GRADE</th>
                  <th className="py-2.5 px-4">MIN ACCURACY</th>
                  <th className="py-2.5 px-4">COMPETENCY LEVEL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs">
                {GRADES.map((g) => (
                  <tr key={g.grade} className="hover:bg-secondary transition-colors">
                    <td className="py-2.5 px-4">
                      <span
                        className={cn(
                          "text-base font-bold tabular-nums",
                          gradeColor(g.grade as LetterGrade)
                        )}
                      >
                        {g.grade}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-foreground tabular-nums whitespace-nowrap">
                      {g.min}
                    </td>
                    <td className="py-2.5 px-4 font-sans text-xs text-muted-foreground">
                      {g.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ink-frame tex-surface-deep rounded-sm p-5 flex flex-col justify-between min-w-0">
          <div>
            <p className="font-mono text-[10px] text-foreground tracking-[0.18em] uppercase font-bold mb-3">
              XP YIELD &amp; PROGRESSION METRICS
            </p>
            <p className="text-xs text-muted-foreground font-sans leading-relaxed mb-4">
              XP yield scales dynamically based on accuracy percentage, streak multiplier, time bonus, and mode difficulty:
            </p>
            <div className="space-y-2.5 font-mono text-xs text-muted-foreground">
              <div className="p-2.5 bg-card border-2 border-frame rounded-sm flex flex-wrap items-center justify-between gap-2">
                <span className="text-foreground">Base Correct Yield:</span>
                <span className="text-foreground font-bold tabular-nums">+100 XP per question</span>
              </div>
              <div className="p-2.5 bg-card border-2 border-frame rounded-sm flex flex-wrap items-center justify-between gap-2">
                <span className="text-foreground">Streak Multiplier:</span>
                <span className="text-status-success font-bold tabular-nums">1.0x + (streak × 0.1x)</span>
              </div>
              <div className="p-2.5 bg-card border-2 border-frame rounded-sm flex flex-wrap items-center justify-between gap-2">
                <span className="text-foreground">S+ Mastery Bonus:</span>
                <span className="text-status-warning font-bold tabular-nums">+500 XP bonus</span>
              </div>
              <div className="p-2.5 bg-card border-2 border-frame rounded-sm flex flex-wrap items-center justify-between gap-2">
                <span className="text-foreground">Zero Hints Bonus:</span>
                <span className="text-status-info font-bold tabular-nums">+250 XP bonus</span>
              </div>
            </div>
          </div>
          <div className="p-3 bg-card border-2 border-frame border-l-4 border-l-primary rounded-sm font-mono text-[11px] text-foreground mt-4 leading-relaxed">
            <span className="font-bold text-status-warning">// PRO-TIP: </span>
            Maintain a streak ≥ 10 in Hardcore or Survival mode to maximize rank progression.
          </div>
        </div>
      </div>
    </section>
  )
}

export function FlashcardsSection({ register }: SectionProps) {
  return (
    <section
      id="flashcards"
      ref={register("flashcards")}
      aria-labelledby="h-flashcards"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="06" title="FLASHCARDS & RETENTION HEATMAP" />
      <h2
        id="h-flashcards"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        2D Retention Heatmap &amp; Intelligent Routing
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        The Flashcard engine does not cycle cards randomly. It calculates real-time memory stability per topic node and renders a live 2D retention matrix.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <div className="ink-frame bg-card rounded-sm p-5 min-w-0">
          <p className="font-mono text-[10px] text-foreground tracking-[0.18em] uppercase font-bold mb-3">
            RETENTION URGENCY TIERS
          </p>
          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-2.5 bg-surface-deep border-2 border-frame border-l-4 border-l-status-success rounded-sm">
              <span className="inline-flex items-center gap-1.5 text-status-success font-bold w-28 shrink-0">
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                MASTERED
              </span>
              <span className="text-muted-foreground font-sans text-xs min-w-[160px] flex-1">
                ≥ 90% retention. Stability S &gt; 14 days.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-2.5 bg-surface-deep border-2 border-frame border-l-4 border-l-status-info rounded-sm">
              <span className="inline-flex items-center gap-1.5 text-status-info font-bold w-28 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                STABLE
              </span>
              <span className="text-muted-foreground font-sans text-xs min-w-[160px] flex-1">
                75% – 89% retention. Routine maintenance.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-2.5 bg-surface-deep border-2 border-frame border-l-4 border-l-status-warning rounded-sm">
              <span className="inline-flex items-center gap-1.5 text-status-warning font-bold w-28 shrink-0">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                DUE SOON
              </span>
              <span className="text-muted-foreground font-sans text-xs min-w-[160px] flex-1">
                50% – 74% retention. Priority retrieval cue.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-2.5 bg-surface-deep border-2 border-frame border-l-4 border-l-status-danger rounded-sm">
              <span className="inline-flex items-center gap-1.5 text-status-danger font-bold w-28 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                CRITICAL
              </span>
              <span className="text-muted-foreground font-sans text-xs min-w-[160px] flex-1">
                &lt; 50% retention. Memory trace in lapse state.
              </span>
            </div>
          </div>
        </div>

        <div className="ink-frame tex-surface-deep rounded-sm p-5 flex flex-col justify-between min-w-0">
          <div>
            <p className="font-mono text-[10px] text-foreground tracking-[0.18em] uppercase font-bold mb-2">
              INTELLIGENT SOCRATIC ROUTING
            </p>
            <p className="text-xs text-muted-foreground font-sans leading-relaxed mb-3">
              When starting a study session, the routing algorithm builds a prioritized queue:
            </p>
            <ol className="list-decimal list-inside font-sans text-xs text-muted-foreground space-y-2 leading-relaxed">
              <li>
                <strong className="text-foreground font-mono">Critical Lapsed Items:</strong> Cards with R &lt; 50% placed at start of queue.
              </li>
              <li>
                <strong className="text-foreground font-mono">Due for Review:</strong> Cards whose stability interval expired today.
              </li>
              <li>
                <strong className="text-foreground font-mono">High-Latency Hesitations:</strong> Cards where decision latency exceeded 7000ms.
              </li>
              <li>
                <strong className="text-foreground font-mono">New Unencoded Cards:</strong> Fresh syllabus material.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AIImportSection({ register }: SectionProps) {
  return (
    <section
      id="ai-import"
      ref={register("ai-import")}
      aria-labelledby="h-import"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="07" title="AI IMPORT WIZARD & DATA SCHEMA" />
      <h2
        id="h-import"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Socratic AI Import Wizard &amp; Data Contracts
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Generate complete, structured subjects from syllabi, lecture slides, or textbook chapters using ChatGPT, Claude, Gemini, or local models. No API keys required.
      </p>

      {/* 5 Step Wizard Flow */}
      <div className="space-y-3 mb-8">
        {[
          { step: "01", title: "PRESET & TOPIC", body: 'Enter your subject title (e.g. "Operating Systems") and select a pedagogical preset: Finals Prep, Concept Journey, Quick Drill, Full Revision, or Custom Blocks (or click Skip to Paste JSON).' },
          { step: "02", title: "PEDAGOGICAL BIAS", body: "Calibrate the ratio between theoretical understanding (first principles) and applied technical problem-solving." },
          { step: "03", title: "VOLUME THRESHOLD", body: "Select total question volume (1–500 questions, with quick presets for 20, 40, 80, or 120) tailored to your study session." },
          { step: "04", title: "BUILD & COPY PROMPT", body: "Use Path A to bundle parsed .pdf/.docx/.md/.txt notes into a single .txt study package, or expand Path B to copy the raw system prompt directly." },
          { step: "05", title: "PASTE & VALIDATE", body: "Paste the LLM JSON response or drop a .json file. FINALIST validates syntax, options, answers, and achievement criteria live with automated recovery warnings." },
        ].map((s) => (
          <div
            key={s.step}
            className="ink-frame-sm bg-card rounded-sm p-4 flex gap-3 sm:gap-4 min-w-0"
          >
            <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] h-fit shrink-0 tabular-nums">
              {s.step}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-bold text-foreground tracking-wider uppercase mb-1 break-words">
                {s.title}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                {s.body}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* LaTeX & Mermaid Rules */}
      <div className="ink-frame tex-surface-deep rounded-sm p-5 mb-6 min-w-0">
        <p className="font-mono text-[10px] text-foreground tracking-[0.18em] uppercase font-bold mb-3">
          // MATHEMATICAL &amp; DIAGRAMMATIC STANDARDS
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs text-muted-foreground">
          <div className="p-3.5 bg-card border-2 border-frame rounded-sm min-w-0">
            <span className="text-foreground font-bold">LaTeX Math Formatting:</span>
            <p className="font-sans text-xs text-muted-foreground mt-1 leading-relaxed">
              Use{" "}
              <code className="bg-surface-deep border border-border px-1 py-0.5 rounded-sm text-foreground font-mono">
                $$...$$
              </code>{" "}
              for centered block math and{" "}
              <code className="bg-surface-deep border border-border px-1 py-0.5 rounded-sm text-foreground font-mono">
                $...$
              </code>{" "}
              for inline expressions. Rendered automatically via KaTeX.
            </p>
          </div>
          <div className="p-3.5 bg-card border-2 border-frame rounded-sm min-w-0">
            <span className="text-foreground font-bold">Mermaid Architecture Diagrams:</span>
            <p className="font-sans text-xs text-muted-foreground mt-1 leading-relaxed">
              Provide raw Mermaid source syntax in the question&apos;s{" "}
              <code className="bg-surface-deep border border-border px-1 py-0.5 rounded-sm text-foreground font-mono break-all">
                &quot;diagram&quot;
              </code>{" "}
              JSON field (no code fences) for state machines, flowcharts, and sequence diagrams.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ShortcutsSection({ register }: SectionProps) {
  return (
    <section
      id="shortcuts"
      ref={register("shortcuts")}
      aria-labelledby="h-shortcuts"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="08" title="KEYBOARD SHORTCUTS & ERGONOMICS" />
      <h2
        id="h-shortcuts"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Rapid Frictionless Hotkeys
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Keep your hands on the keyboard for maximum study velocity and zero cognitive disruption.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
        {[
          { key: "1  2  3  4", action: "Select MCQ Option A, B, C, or D", context: "Live Quiz Session" },
          { key: "Enter / Space", action: "Submit Answer / Next Question", context: "Live Quiz Session" },
          { key: "H", action: "Trigger Socratic Hint (before reveal)", context: "Live Quiz Session" },
          { key: "Space / Enter", action: "Flip Card & Reveal Answer", context: "Flashcard Console" },
          { key: "1 / 2", action: "Rate 'Still Learning' vs 'Got It'", context: "Flashcard Console" },
          { key: "R / Enter", action: "Play Again (Restart Mode)", context: "Results Screen" },
          { key: "H", action: "Return to Home Console", context: "Results Screen" },
          { key: "Tab / Shift+Tab", action: "Navigate Accessible Focus Ring", context: "Universal" },
          { key: "Esc", action: "Close Modals / Review Deck", context: "Universal" },
        ].map((item) => (
          <div
            key={`${item.key}-${item.context}`}
            className="ink-frame-sm bg-card rounded-sm p-4 flex flex-col justify-between gap-2 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <kbd className="px-2 py-1 bg-foreground text-background border-2 border-frame font-mono font-bold text-xs rounded-sm">
                {item.key}
              </kbd>
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.14em]">
                {item.context}
              </span>
            </div>
            <p className="font-sans text-xs text-foreground font-semibold">{item.action}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function TipsSection({ register }: SectionProps) {
  return (
    <section
      id="tips"
      ref={register("tips")}
      aria-labelledby="h-tips"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="09" title="TIPS & COGNITIVE HYGIENE" />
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

export function ProjectLinksSection({ register }: SectionProps) {
  return (
    <section
      id="project-links"
      ref={register("project-links")}
      aria-labelledby="h-links"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="10" title="OPEN DATA CONTRACT & REPO" />
      <h2
        id="h-links"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Open Source &amp; Community Ecosystem
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        FINALIST MOLD V2 is built with open data formats, strict TypeScript contracts, and zero lock-in.
      </p>

      <div className="space-y-4 mb-10">
        {[
          {
            label: "GitHub Repository",
            href: "https://github.com/AhmedNasser-bug/finals-qb",
            sub: "github.com/AhmedNasser-bug/finals-qb",
            desc: "Full source code, Next.js 16 architecture, test suite, and open issue tracker.",
          },
          {
            label: "Report an Issue / Feature Request",
            href: "https://github.com/AhmedNasser-bug/finals-qb/issues",
            sub: "github.com/AhmedNasser-bug/finals-qb/issues",
            desc: "Found a bug or have a suggestion? Open an issue on GitHub.",
          },
          {
            label: "Contributor & Subject Authoring Guidelines",
            href: "https://github.com/AhmedNasser-bug/finals-qb/blob/main/CONTRIBUTORS.md",
            sub: "CONTRIBUTORS.md",
            desc: "Learn how to author and submit custom academic subjects to the community repository.",
          },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="ink-frame-sm bg-card hover:bg-secondary rounded-sm p-5 flex items-start justify-between gap-4 transition-colors group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground min-w-0"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-bold text-foreground group-hover:underline tracking-wide uppercase mb-1 break-words">
                {link.label}
              </p>
              <p className="font-mono text-[10px] text-status-info tracking-wider mb-1.5 break-all">
                {link.sub}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                {link.desc}
              </p>
            </div>
            <ExternalLink
              className="w-4 h-4 text-muted-foreground group-hover:text-foreground shrink-0 mt-1 transition-colors"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>

      <div className="pt-8 border-t-2 border-frame/25 text-center font-mono text-[10px] text-muted-foreground tracking-[0.18em] uppercase break-words">
        FINALIST MOLD V2 · OPERATIONAL PROTOCOL · 100% OFFLINE-FIRST · ZERO TRACKING
      </div>
    </section>
  )
}
