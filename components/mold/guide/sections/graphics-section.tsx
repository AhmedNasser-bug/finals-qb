"use client"

import React from "react"
import { Accessibility, Gauge, Palette, Sparkles } from "lucide-react"
import { SectionHeader, type SectionProps } from "./shared"

const LIGHT_EDITIONS = [
  "Archival Parchment (Default)",
  "Paper Mono",
  "Solar Parchment",
  "Nordic Glacier",
] as const

const DARK_EDITIONS = [
  "Archival Obsidian (Default)",
  "Amber Phosphor",
  "Cyber Emerald",
  "Midnight Sapphire",
  "Crimson Dracula",
  "Solar Sepia",
  "Synthwave 84",
  "Nordic Frost",
] as const

const GRAPHICS_PRESETS = [
  { name: "ARCHIVAL FULL", desc: "Full ink boil, paper grain, ink dust canvas, and press physics." },
  { name: "STUDY FOCUS", desc: "Subtle boil with scratch canvas auto-paused during timed quizzes." },
  { name: "CALM PRINT", desc: "Static ink with crosshatched paper and hard offset shadows." },
  { name: "ULTRA PERF", desc: "Minimal rendering with boil, grain, dust, shadows, and press off." },
] as const

const GRAPHICS_CONTROLS = [
  { label: "TWITCH TOGGLE", detail: "One-tap header control to enable or pause live SVG ink-boil anytime." },
  { label: "BOIL TIERS", detail: "Static (0 displacement), Subtle (Tier 1 stamps/edges), or Full (Tier 1 + Tier 2 accents)." },
  { label: "BOIL TEMPO", detail: "Still (180ms), Study (135ms), or Cram (88ms) frame cadence." },
  { label: "SURFACE TOGGLES", detail: "Independent switches for paper texture, scratch canvas, hard shadows, and press physics." },
] as const

export function GraphicsSection({ register }: SectionProps) {
  return (
    <section
      id="graphics"
      ref={register("graphics")}
      aria-labelledby="h-graphics"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="10" title="THEMES & GRAPHICS STUDIO" />
      <h2
        id="h-graphics"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        12 Archival Print Editions &amp; Tactile Graphics
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Every edition shares the exact Archival Scratchy Ink grammar: crosshatched cardstock, crisp structural borders, zero-blur hard offset shadows, and clean legibility. Body copy, question stems, answer options, inputs, KaTeX math, and Mermaid diagrams always stay strictly static.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="ink-frame-sm bg-card rounded-sm p-5 min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <Palette className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs font-bold text-foreground tracking-[0.14em] uppercase">
              4 LIGHT PRINT EDITIONS
            </span>
          </div>
          <ul className="space-y-1.5 font-mono text-xs text-muted-foreground">
            {LIGHT_EDITIONS.map((name) => (
              <li key={name} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary border border-frame shrink-0" aria-hidden="true" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ink-frame-sm bg-card rounded-sm p-5 min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs font-bold text-foreground tracking-[0.14em] uppercase">
              8 DARK PRINT EDITIONS
            </span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-xs text-muted-foreground">
            {DARK_EDITIONS.map((name) => (
              <li key={name} className="flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-primary border border-frame shrink-0" aria-hidden="true" />
                <span className="truncate">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ink-frame tex-surface-deep rounded-sm p-5 mb-6 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <Gauge className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
          <p className="font-mono text-[10px] font-bold text-foreground tracking-[0.18em] uppercase">
            // GRAPHICS PRESETS &amp; LIVE CONTROLS
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {GRAPHICS_PRESETS.map((p) => (
            <div key={p.name} className="bg-card border-2 border-frame rounded-sm p-3 min-w-0">
              <p className="font-mono text-[11px] font-bold text-foreground uppercase mb-1">{p.name}</p>
              <p className="font-sans text-xs text-muted-foreground leading-snug">{p.desc}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GRAPHICS_CONTROLS.map((ctrl) => (
            <div key={ctrl.label} className="bg-card border-2 border-frame rounded-sm p-3 min-w-0">
              <span className="font-mono text-[10px] font-bold text-foreground tracking-[0.14em] uppercase block mb-0.5">
                {ctrl.label}
              </span>
              <span className="font-sans text-xs text-muted-foreground leading-snug">{ctrl.detail}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="ink-frame-sm bg-card rounded-sm p-4 sm:p-5 border-l-4 border-l-status-success flex items-start gap-3">
        <Accessibility className="w-4 h-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed min-w-0 flex-1">
          <strong className="font-mono text-foreground uppercase tracking-wider mr-1.5">
            Reduced Motion &amp; Accessibility:
          </strong>
          When your OS enables <code className="bg-surface-deep border border-frame px-1.5 py-0.5 rounded-sm font-mono text-[11px] text-foreground">prefers-reduced-motion</code>, FINALIST automatically defaults ink-boil and the scratch canvas to off. Quiz auto-pause freezes ambient canvas ink during active timed sessions, and all themes enforce WCAG AA status ink contrast with forced-colors border fallbacks.
        </p>
      </div>
    </section>
  )
}
