"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { GAME_MODES } from "@/lib/guide/guide-constants"
import { SectionHeader, type SectionProps } from "./shared"

export function GameModesSection({ register }: SectionProps) {
  return (
    <section
      id="game-modes"
      ref={register("game-modes")}
      aria-labelledby="h-gamemodes"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="04" title="GAME MODES" />
      <h2
        id="h-gamemodes"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        The 7 Game Modes Matrix
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Each mode targets a distinct cognitive stress vector: time pressure, difficulty filtering, endurance, or targeted topic repair.
      </p>

      <div className="ink-frame bg-card rounded-sm mb-8">
        <div className="overflow-x-auto">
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
                      row.diffColor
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
      </div>
    </section>
  )
}
