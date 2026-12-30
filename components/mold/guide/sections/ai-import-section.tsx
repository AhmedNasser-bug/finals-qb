"use client"

import React from "react"
import { Layers, Sparkles } from "lucide-react"
import { SectionHeader, type SectionProps } from "./shared"

const WIZARD_STEPS = [
  { step: "01", title: "PRESET & TOPIC", body: 'Enter your subject title (e.g. "Operating Systems") and select a pedagogical preset: Finals Prep, Concept Journey, Quick Drill, Full Revision, or Custom Blocks (or click Skip to Paste Output).' },
  { step: "02", title: "SUBJECT FOCUS", body: "Calibrate the balance between theoretical understanding (first principles) and applied technical problem-solving." },
  { step: "03", title: "VOLUME THRESHOLD", body: "Select total question volume (1–500 questions, with quick presets for 20, 40, 80, or 120) tailored to your study session." },
  { step: "04", title: "COPY PROMPT & RUN AI", body: "Copy the prompt or bundle parsed .pdf/.docx/.md/.txt notes into a single .txt study package, then launch Gemini (Tasks mode), ChatGPT (Thinking / Agent), Claude (Extended Thinking), or DeepSeek (DeepThink) — auto-subcategorization rules are baked in." },
  { step: "05", title: "PASTE & VALIDATE", body: "Paste the AI reply or drop a saved study deck file. FINALIST validates structure, options, answers, subcategories, and achievement criteria live with automated recovery warnings." },
] as const

export function AIImportSection({ register }: SectionProps) {
  return (
    <section
      id="ai-import"
      ref={register("ai-import")}
      aria-labelledby="h-import"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="09" title="AI IMPORT WIZARD &amp; DECK FORMAT" />
      <h2
        id="h-import"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Quick Forge, Auto-Subcategorization &amp; AI Wizard
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        Generate complete, structured subjects from syllabi, lecture slides, or textbook chapters using Google Gemini, ChatGPT, Claude, or DeepSeek. No API keys required.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="ink-frame-sm bg-card border-l-4 border-l-primary rounded-sm p-4 sm:p-5 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs font-bold text-foreground tracking-[0.14em] uppercase">
              QUICK SUBJECT FORGE (+ SUBJECT)
            </span>
          </div>
          <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Need a deck fast? Tap <strong className="text-foreground">+ Subject</strong> for a 3-step flow: name your deck and goal preset (12Q Quick Drill or 25Q Finals/Concept), copy the prompt and open Gemini Tasks / ChatGPT Thinking / Claude Extended Thinking / DeepSeek DeepThink, then paste the AI reply straight onto a new roadmap.
          </p>
        </div>

        <div className="ink-frame-sm bg-card border-l-4 border-l-status-info rounded-sm p-4 sm:p-5 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Layers className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs font-bold text-foreground tracking-[0.14em] uppercase">
              AUTOMATIC SUBCATEGORIZATION
            </span>
          </div>
          <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
            You never need to manually split topics. Both Quick Forge and the full Importer Wizard instruct your AI to subdivide every category into 2–4 concise kebab-case{" "}
            <code className="bg-surface-deep border border-frame px-1 py-0.5 rounded-sm font-mono text-[11px] text-foreground">
              &quot;subcategory&quot;
            </code>{" "}
            slugs (4–8 questions each), ordered from foundational recall to applied edge cases for instant Roadmap doors.
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-8">
        {WIZARD_STEPS.map((s) => (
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
              field (no code fences) for state machines, flowcharts, and sequence diagrams rendered under strict security mode.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
