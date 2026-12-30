"use client"

import React from "react"
import { SectionHeader, type SectionProps } from "./shared"

const SHORTCUTS = [
  { key: "1  2  3  4", action: "Select MCQ Option A, B, C, or D", context: "Live Quiz Session" },
  { key: "Enter / Space", action: "Submit Answer / Next Question", context: "Live Quiz Session" },
  { key: "H", action: "Trigger Socratic Hint (before reveal)", context: "Live Quiz Session" },
  { key: "Space / Enter", action: "Flip Card & Reveal Answer", context: "Flashcard Console" },
  { key: "1 / 2", action: "Rate 'Still Learning' vs 'Got It'", context: "Flashcard Console" },
  { key: "R / Enter", action: "Play Again (Restart Mode)", context: "Results Screen" },
  { key: "H", action: "Return to Home Console", context: "Results Screen" },
  { key: "Tab / Shift+Tab", action: "Navigate Accessible Focus Ring", context: "Universal" },
  { key: "Esc", action: "Close Modals / Review Deck", context: "Universal" },
] as const

export function ShortcutsSection({ register }: SectionProps) {
  return (
    <section
      id="shortcuts"
      ref={register("shortcuts")}
      aria-labelledby="h-shortcuts"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="11" title="KEYBOARD SHORTCUTS & ERGONOMICS" />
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
        {SHORTCUTS.map((item) => (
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
