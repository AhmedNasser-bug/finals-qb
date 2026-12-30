"use client"

import React from "react"
import { AlertTriangle, Check, Clock, ShieldCheck } from "lucide-react"
import { SectionHeader, type SectionProps } from "./shared"

const RETENTION_TIERS = [
  {
    Icon: Check,
    label: "MASTERED",
    colorClass: "text-status-success",
    borderClass: "border-l-status-success",
    desc: "≥ 90% retention. Stability S > 14 days.",
  },
  {
    Icon: ShieldCheck,
    label: "STABLE",
    colorClass: "text-status-info",
    borderClass: "border-l-status-info",
    desc: "75% – 89% retention. Routine maintenance.",
  },
  {
    Icon: Clock,
    label: "DUE SOON",
    colorClass: "text-status-warning",
    borderClass: "border-l-status-warning",
    desc: "50% – 74% retention. Priority retrieval cue.",
  },
  {
    Icon: AlertTriangle,
    label: "CRITICAL",
    colorClass: "text-status-danger",
    borderClass: "border-l-status-danger",
    desc: "< 50% retention. Memory trace in lapse state.",
  },
] as const

export function FlashcardsSection({ register }: SectionProps) {
  return (
    <section
      id="flashcards"
      ref={register("flashcards")}
      aria-labelledby="h-flashcards"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="08" title="FLASHCARDS & RETENTION HEATMAP" />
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
            {RETENTION_TIERS.map(({ Icon, label, colorClass, borderClass, desc }) => (
              <div
                key={label}
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 p-2.5 bg-surface-deep border-2 border-frame border-l-4 ${borderClass} rounded-sm`}
              >
                <span className={`inline-flex items-center gap-1.5 ${colorClass} font-bold w-28 shrink-0`}>
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {label}
                </span>
                <span className="text-muted-foreground font-sans text-xs min-w-[160px] flex-1">
                  {desc}
                </span>
              </div>
            ))}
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
