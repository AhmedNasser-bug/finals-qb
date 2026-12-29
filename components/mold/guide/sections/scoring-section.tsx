"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { GRADES } from "@/lib/guide/guide-constants"
import { gradeColor, type LetterGrade } from "@/lib/types/mold-types"
import { SectionHeader, type SectionProps } from "./shared"

const XP_ROWS = [
  { label: "Base Correct Yield:", value: "+100 XP per question", accent: "text-foreground" },
  { label: "Streak Multiplier:", value: "1.0x + (streak × 0.1x)", accent: "text-status-success" },
  { label: "S+ Mastery Bonus:", value: "+500 XP bonus", accent: "text-status-warning" },
  { label: "Zero Hints Bonus:", value: "+250 XP bonus", accent: "text-status-info" },
] as const

export function ScoringSection({ register }: SectionProps) {
  return (
    <section
      id="scoring"
      ref={register("scoring")}
      aria-labelledby="h-scoring"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="07" title="SCORING & PERFORMANCE GRADES" />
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
              {XP_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="p-2.5 bg-card border-2 border-frame rounded-sm flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-foreground">{row.label}</span>
                  <span className={cn("font-bold tabular-nums", row.accent)}>{row.value}</span>
                </div>
              ))}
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
