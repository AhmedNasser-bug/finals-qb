import React from "react"
import Link from "next/link"
import "./landing.css"
import { FoldEngine } from "./fold-engine"
import { HeroActionButtons, FinalCtaButton } from "./hero-actions"
import { WorkspaceCopyAction } from "./workspace-copy-action"
import { FaqAccordion } from "./faq-accordion"
import {
  STUDY_MODES_LIST,
  PRELOADED_COURSES,
  PRICING_ROWS,
} from "./landing-data"

function FoldHinge({ fillClass }: { fillClass: string }) {
  return (
    <div className="fold-hinge" aria-hidden="true">
      <svg className="w-full h-full block ink-boil" viewBox="0 0 1440 24" preserveAspectRatio="none">
        <path
          d="M0,14 L120,4 L260,18 L410,6 L570,19 L740,5 L910,17 L1080,6 L1260,18 L1440,8 L1440,24 L0,24 Z"
          className={fillClass}
        />
        <path
          d="M0,14 L120,4 L260,18 L410,6 L570,19 L740,5 L910,17 L1080,6 L1260,18 L1440,8"
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  )
}

export function LandingPage() {
  return (
    <FoldEngine>
      {/* Isolate 9-scene stacking (10..90) below the global #scratch-canvas (z-70) and floating chrome (z-105+) */}
      <main id="fold-stage" className="relative z-0">
        {/* ==========================================================
            SCENE 01 · ACT I: CALM STILLNESS (EXAM DESK & STOPWATCH)
            ========================================================== */}
        <div
          id="s-01"
          className="fold-wrap"
          style={{ zIndex: 10 }}
          data-scene-idx="0"
          data-tempo="165"
          data-label="01 / 09 · CALM"
        >
          <section className="fold-sheet tex-paper flex items-center justify-center px-6 py-24">
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute inset-0 flex items-center justify-center"
              data-depth="-0.22"
              aria-hidden="true"
            >
              <span className="font-serif font-black text-[23vw] tracking-tight text-foreground/[0.045] leading-none">
                FINALIST
              </span>
            </div>

            {/* Twitchy Exam Stopwatch & Resting Pencil Etching */}
            <div
              className="p-layer pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.22] ink-boil-twitch"
              data-depth="-0.12"
              aria-hidden="true"
            >
              <svg
                className="w-[340px] sm:w-[560px] h-auto text-foreground"
                viewBox="0 0 460 420"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="210" y="34" width="40" height="16" rx="2" strokeWidth="2.2" />
                <line x1="230" y1="50" x2="230" y2="68" strokeWidth="2.5" />
                <path d="M312 88 L328 72 M320 64 L336 80" strokeWidth="2.2" />
                <circle cx="230" cy="200" r="132" strokeWidth="2.5" />
                <circle cx="230" cy="200" r="114" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="6 5" />
                <path d="M230 86 V102 M344 200 H328 M230 314 V298 M116 200 H132" strokeWidth="2.6" />
                <path d="M230 96 A104 104 0 0 1 322 152" stroke="hsl(var(--primary))" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
                <line x1="230" y1="200" x2="230" y2="122" strokeWidth="3" strokeLinecap="round" />
                <line x1="230" y1="200" x2="294" y2="168" stroke="hsl(var(--primary))" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="230" cy="200" r="7" fill="currentColor" />
                <path d="M62 356 H398 M86 374 H374" strokeWidth="2.2" />
                <path d="M98 342 L152 342 L162 348 L152 354 L98 354 Z" strokeWidth="1.8" />
              </svg>
            </div>

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-8">
              <p className="font-mono text-xs tracking-[0.24em] uppercase text-muted-foreground">
                {"//"} ACT I · BUILT FOR FINALS WEEK
              </p>

              <h1 className="font-serif font-black text-5xl sm:text-7xl lg:text-8xl leading-[0.98] tracking-tight text-foreground">
                Rehearse under{" "}
                <span className="relative inline-block italic">
                  pressure.
                  <svg
                    className="reveal-svg absolute -bottom-2 left-0 w-full h-5 pointer-events-none ink-boil-twitch"
                    viewBox="0 0 320 26"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      className="draw-path"
                      d="M6 19 C85 8, 210 6, 314 15 C225 22, 110 23, 18 24"
                      stroke="hsl(var(--primary))"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-base sm:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Turn your lecture notes into timed practice exams. Keep your study decks forever,
                drill offline, and skip the bloated apps.
              </p>

              <HeroActionButtons />
            </div>

            <div className="absolute bottom-7 inset-x-0 px-4 text-center font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
              11 SUBJECTS · 848 PRACTICE QUESTIONS · WORKS OFFLINE
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 02 · ACT II: INSTANT PRACTICE (INVERTED)
            ========================================================== */}
        <div
          id="s-02"
          className="fold-wrap"
          style={{ zIndex: 20 }}
          data-scene-idx="1"
          data-tempo="145"
          data-label="02 / 09 · PRACTICE"
        >
          <section className="fold-sheet tex-obsidian text-background flex items-center justify-center px-6 py-24">
            <FoldHinge fillClass="fill-foreground" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -left-8 top-12 font-serif font-black text-[20vw] text-background/[0.04] leading-none"
              data-depth="-0.20"
              aria-hidden="true"
            >
              00:48
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 min-w-0 space-y-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-background border-l-2 border-primary pl-2.5">
                  {"//"} SCENE 02 · INSTANT PRACTICE
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-background leading-[1.05]">
                  No waiting.
                  <br />
                  Pure focus.
                </h2>
                <p className="text-base text-background/75 leading-relaxed">
                  No loading spinners between stems. Local-first state responds on the exact
                  keystroke: press 1 to 4, verify the kernel diagram, and race the 00:48 clock.
                </p>
                <div className="pt-2">
                  <Link
                    id="s02-try-sysprog"
                    href="/?subject=system-programming"
                    className="ink-btn-gold ink-btn-swoosh inline-block font-mono text-xs font-bold tracking-[0.14em] uppercase px-5 py-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                  >
                    Open System Programming →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0 p-layer" data-depth="-0.08">
                <div className="ink-frame-dark bg-foreground p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-background/20 pb-3 font-mono text-[11px] tracking-[0.14em] uppercase">
                    <span className="inline-flex items-center gap-1.5 text-background font-bold">
                      <span className="w-1.5 h-1.5 bg-primary shrink-0" aria-hidden="true" />
                      <span>FINALIST // SPEEDRUN</span>
                    </span>
                    <span className="text-background/70">Q24 OF 40 · 00:48</span>
                  </div>

                  <p className="font-sans font-semibold text-lg sm:text-xl text-background leading-snug m-0">
                    Which hardware event transitions a dual-mode CPU from User Mode (1) into
                    Kernel Mode (0)?
                  </p>

                  <div className="space-y-2.5 font-mono text-xs sm:text-sm">
                    <div className="bg-primary text-primary-foreground border-2 border-foreground px-4 py-2.5 font-bold flex items-center justify-between gap-2">
                      <span>[1] Hardware interrupt, trap, or syscall</span>
                      <span aria-hidden="true">✓</span>
                    </div>
                    <div className="border border-background/25 px-4 py-2.5 text-background/70">
                      [2] Buffered standard C string library call
                    </div>
                    <div className="border border-background/25 px-4 py-2.5 text-background/70">
                      [3] Local stack frame variable write
                    </div>
                  </div>

                  <div className="pt-2 border-t border-background/20 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-background/70">
                    <span>LATENCY LOGGED: 1,420 MS · OPTIMAL</span>
                    <span className="bg-primary text-primary-foreground px-1.5 py-0.5 font-bold">
                      GRADE PACE: S+
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 03 · KEEP YOURS (PAPER DEEP - JSON OWNERSHIP)
            ========================================================== */}
        <div
          id="s-03"
          className="fold-wrap"
          style={{ zIndex: 30 }}
          data-scene-idx="2"
          data-tempo="135"
          data-label="03 / 09 · KEEP YOURS"
        >
          <section className="fold-sheet tex-paper-deep text-foreground flex items-center justify-center px-6 py-24">
            <FoldHinge fillClass="fill-surface-deep" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -right-4 bottom-8 font-serif font-black text-[22vw] text-foreground/[0.045] leading-none"
              data-depth="-0.18"
              aria-hidden="true"
            >
              JSON
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 min-w-0 p-layer order-2 lg:order-1" data-depth="-0.08">
                <div className="ink-frame bg-background p-5 sm:p-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-frame pb-3 font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
                    <span>SCHEMA: FULLSUBJECTDATA</span>
                    <span className="bg-primary text-primary-foreground px-2 py-0.5 border border-frame">
                      LOCAL STORAGE
                    </span>
                  </div>

                  <pre className="font-mono text-xs leading-relaxed text-foreground overflow-x-auto m-0">
{`{
  "id": "system-programming",
  "questions": [ 200 stems + Mermaid ],
  "flashcards": [ 42 SM-2 items ],
  "terminology": { 21 categories },
  "achievements": [ unlocked locally ]
}`}
                  </pre>

                  <div className="pt-3 border-t-2 border-frame flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                    <span>ZERO VENDOR LOCK-IN</span>
                    <span>EXPORT JSON ANYTIME</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 min-w-0 space-y-5 order-1 lg:order-2">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">
                  {"//"} SCENE 03 · KEEP YOURS
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-foreground leading-[1.05]">
                  Own every deck.
                  <br />
                  Forever.
                </h2>
                <p className="text-base text-muted-foreground leading-relaxed">
                  No paywalled flashcard hostage tricks. Every course is a clean, inspectable
                  JSON file stored right inside your browser so your exam archive survives any
                  semester.
                </p>
                <div className="pt-2">
                  <Link
                    id="s03-import-json"
                    href="/subjects"
                    className="ink-btn inline-block bg-background text-foreground font-mono text-xs font-bold tracking-[0.14em] uppercase px-5 py-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    Open JSON Importer →
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 04 · SHARE CLASS (INVERTED - COHORT #SHARE= LINK)
            ========================================================== */}
        <div
          id="s-04"
          className="fold-wrap"
          style={{ zIndex: 40 }}
          data-scene-idx="3"
          data-tempo="125"
          data-label="04 / 09 · SHARE CLASS"
        >
          <section className="fold-sheet tex-obsidian text-background flex items-center justify-center px-6 py-24">
            <FoldHinge fillClass="fill-foreground" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute left-4 bottom-8 font-serif font-black text-[18vw] text-background/[0.04] leading-none"
              data-depth="-0.20"
              aria-hidden="true"
            >
              #SHARE
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 min-w-0 space-y-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-background border-l-2 border-primary pl-2.5">
                  {"//"} SCENE 04 · SHARE CLASS
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-background leading-[1.05]">
                  One link equips the lecture hall.
                </h2>
                <p className="text-base text-background/75 leading-relaxed">
                  Compress a 200-question deck into a self-contained{" "}
                  <code className="text-background underline decoration-primary decoration-2 underline-offset-2">
                    #share=
                  </code>{" "}
                  URL or downloadable JSON file. Classmates open the link and drill offline in one click.
                </p>
              </div>

              <div className="lg:col-span-7 min-w-0 p-layer" data-depth="-0.08">
                <div className="ink-frame-dark bg-foreground p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                  {/* Twitchy Constellation Broadcast SVG */}
                  <svg
                    className="w-36 h-36 shrink-0 ink-boil-twitch"
                    viewBox="0 0 160 160"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="80" cy="80" r="64" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="5 4" />
                    <circle cx="80" cy="80" r="36" stroke="hsl(var(--background))" strokeWidth="1.5" opacity="0.6" />
                    <polygon points="80,58 99,80 80,102 61,80" fill="hsl(var(--primary))" stroke="hsl(var(--foreground))" strokeWidth="2" />
                    <circle cx="80" cy="16" r="5" fill="hsl(var(--background))" />
                    <circle cx="144" cy="80" r="5" fill="hsl(var(--background))" />
                    <circle cx="80" cy="144" r="5" fill="hsl(var(--background))" />
                    <circle cx="16" cy="80" r="5" fill="hsl(var(--background))" />
                  </svg>

                  <div className="space-y-3 min-w-0 w-full">
                    <span className="inline-block font-mono text-[10px] font-bold tracking-[0.16em] uppercase bg-primary text-primary-foreground px-2 py-0.5">
                      ZERO-BACKEND HANDOFF
                    </span>
                    <p className="font-mono text-xs text-background/85 break-all m-0 border border-background/25 p-3">
                      /subjects#share=eJx9kMtqwzAQRX9l0NoW...
                    </p>
                    <p className="font-mono text-[11px] text-background/65 m-0">
                      BUILD ONCE · VALIDATED ON IMPORT · SHARE LINK READY
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 05 · FOCUS & PRINT (PAPER - KATEX, MERMAID, RTL, A4)
            ========================================================== */}
        <div
          id="s-05"
          className="fold-wrap"
          style={{ zIndex: 50 }}
          data-scene-idx="4"
          data-tempo="115"
          data-label="05 / 09 · FOCUS & PRINT"
        >
          <section className="fold-sheet tex-paper text-foreground flex items-center justify-center px-6 py-24">
            <FoldHinge fillClass="fill-background" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute right-6 top-16 font-serif font-black text-[20vw] text-foreground/[0.045] leading-none"
              data-depth="-0.18"
              aria-hidden="true"
            >
              A4
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 min-w-0 p-layer order-2 lg:order-1" data-depth="-0.08">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="ink-frame bg-background p-4 space-y-2 min-w-0">
                    <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-muted-foreground">
                      STEM MATH
                    </span>
                    <p className="font-mono text-sm font-bold text-foreground m-0">
                      R(t) = e^(-t / S)
                    </p>
                    <p className="text-xs text-muted-foreground m-0">
                      KaTeX equations + strict Mermaid diagrams.
                    </p>
                  </div>

                  <div className="ink-frame bg-background p-4 space-y-2 min-w-0" dir="rtl">
                    <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-muted-foreground">
                      ARABIC RTL
                    </span>
                    <p className="font-sans text-sm font-bold text-foreground m-0">
                      دراسة الجدوى الاقتصادية
                    </p>
                    <p className="text-xs text-muted-foreground m-0">
                      دعم كامل للاتجاه من اليمين لليسار.
                    </p>
                  </div>

                  <div className="ink-frame bg-background p-4 space-y-2 sm:col-span-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-widest uppercase">
                      <span>12 THEMES · 4 LAYOUTS · A4 PRINT PACKET</span>
                      <span className="text-foreground">INK-FRIENDLY</span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground m-0">
                      Switch between Paper Mono, Amber Phosphor, Nordic Glacier, or Solar Parchment,
                      or print an entire subject cleanly to A4 paper.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 min-w-0 space-y-5 order-1 lg:order-2">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">
                  {"//"} SCENE 05 · FOCUS &amp; PRINT
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-foreground leading-[1.05]">
                  Built for STEM proofs, RTL, and paper.
                </h2>
                <p className="text-base text-muted-foreground leading-relaxed">
                  Study late at night in high-contrast dark mode, switch to warm archival paper for
                  daylight reading, or print a physical mock packet before an exam.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 06 · ANY AI $0 (PAPER DEEP - PROMPT IMPORTER)
            ========================================================== */}
        <div
          id="s-06"
          className="fold-wrap"
          style={{ zIndex: 60 }}
          data-scene-idx="5"
          data-tempo="105"
          data-label="06 / 09 · ANY AI $0"
        >
          <section className="fold-sheet tex-paper-deep text-foreground flex items-center justify-center px-6 py-24">
            <FoldHinge fillClass="fill-surface-deep" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -left-4 bottom-8 font-serif font-black text-[24vw] text-foreground/[0.045] leading-none"
              data-depth="-0.20"
              aria-hidden="true"
            >
              $0
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 min-w-0 space-y-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">
                  {"//"} SCENE 06 · ANY AI $0
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-foreground leading-[1.05]">
                  Bring your own AI. Pay zero.
                </h2>
                <p className="text-base text-muted-foreground leading-relaxed">
                  Copy this schema prompt into ChatGPT, Claude, or Gemini alongside your lecture
                  slides. Paste the JSON back into Finalist and start drilling in under sixty
                  seconds.
                </p>
              </div>

              <div className="lg:col-span-7 min-w-0 p-layer" data-depth="-0.08">
                <WorkspaceCopyAction />
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 07 · STUDY MAP (INVERTED, TALL - 7 MODES & 10 COURSES)
            ========================================================== */}
        <div
          id="s-07"
          className="fold-wrap fold-wrap-tall scroll-mt-20"
          style={{ zIndex: 70 }}
          data-scene-idx="6"
          data-tempo="95"
          data-label="07 / 09 · STUDY MAP"
        >
          <section className="fold-sheet fold-tall tex-obsidian text-background flex items-center justify-center px-6 pt-28 pb-24">
            <FoldHinge fillClass="fill-foreground" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute right-2 top-12 font-serif font-black text-[20vw] text-background/[0.04] leading-none"
              data-depth="-0.16"
              aria-hidden="true"
            >
              7×11
            </div>

            <div className="relative z-10 max-w-6xl mx-auto w-full space-y-10">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-background border-l-2 border-primary pl-2.5">
                  {"//"} SCENE 07 · STUDY MAP
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-background leading-[1.05]">
                  Seven drills. Eleven ready courses.
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: 7 Modes */}
                <div className="lg:col-span-5 min-w-0 ink-frame-dark bg-foreground p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-background border-b border-background/20 pb-2.5">
                    <span className="w-1.5 h-1.5 bg-primary shrink-0" aria-hidden="true" />
                    <span>7 EXECUTION MODES</span>
                  </div>
                  <div className="divide-y divide-background/20">
                    {STUDY_MODES_LIST.map((m) => (
                      <div key={m.name} className="py-2.5 flex items-baseline justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-sans font-bold text-sm text-background">{m.name}</span>
                          <p className="text-xs text-background/70 m-0">{m.desc}</p>
                        </div>
                        <span className="font-mono text-[10px] text-background border border-primary px-1.5 py-0.5 shrink-0">
                          {m.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: 11 Preloaded Subjects */}
                <div className="lg:col-span-7 min-w-0 ink-frame-dark bg-foreground p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-background border-b border-background/20 pb-2.5">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-primary shrink-0" aria-hidden="true" />
                      <span>11 PRELOADED COURSES</span>
                    </span>
                    <span className="text-background/70">848 QS · 324 CARDS</span>
                  </div>
                  <div className="divide-y divide-background/20">
                    {PRELOADED_COURSES.map((c) => (
                      <Link
                        key={c.id}
                        id={`map-course-${c.id}`}
                        href={`/?subject=${encodeURIComponent(c.id)}`}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2 hover:underline decoration-primary decoration-2 underline-offset-4 transition-colors group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                      >
                        <span className="font-sans font-semibold text-sm text-background min-w-0">
                          {c.name}
                        </span>
                        <span className="font-mono text-[11px] text-background/70 shrink-0">
                          {c.questions} Qs · {c.flashcards} {c.flashcards === 1 ? "Card" : "Cards"} →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 08 · PLANS (PAPER, TALL - CLEAR PRICING MATRIX)
            ========================================================== */}
        <div
          id="s-08"
          className="fold-wrap fold-wrap-tall scroll-mt-20"
          style={{ zIndex: 80 }}
          data-scene-idx="7"
          data-tempo="120"
          data-label="08 / 09 · PLANS"
        >
          <section className="fold-sheet fold-tall tex-paper text-foreground flex items-center justify-center px-6 pt-28 pb-24">
            <FoldHinge fillClass="fill-background" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -left-4 top-12 font-serif font-black text-[18vw] text-foreground/[0.04] leading-none"
              data-depth="-0.16"
              aria-hidden="true"
            >
              PLANS
            </div>

            <div className="relative z-10 max-w-6xl mx-auto w-full space-y-8">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">
                  {"//"} SCENE 08 · PLANS
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl text-foreground leading-[1.05]">
                  Core engine is $0 forever.
                </h2>
                <p className="text-base text-muted-foreground m-0">
                  Only upgrade if you want one-click automated AI exam synthesis.
                </p>
              </div>

              <div className="fl-plan-table-wrap">
                <table className="fl-plan-table">
                  <thead>
                    <tr>
                      <th scope="col">Capability</th>
                      <th scope="col">Core</th>
                      <th scope="col">Monthly</th>
                      <th scope="col" className="fl-plan-popular">
                        Annual{" "}
                        <span className="font-mono text-[10px] bg-foreground text-background px-1.5 py-0.5 align-middle ml-1 rounded-[2px]">
                          POPULAR
                        </span>
                      </th>
                      <th scope="col">Lifetime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PRICING_ROWS.map((row) => (
                      <tr key={row.feature}>
                        <td className="font-semibold text-sm text-foreground">{row.feature}</td>
                        <td className="font-mono text-xs sm:text-sm text-foreground">{row.core}</td>
                        <td className="font-mono text-xs sm:text-sm text-foreground">{row.monthly}</td>
                        <td className="font-mono text-xs sm:text-sm font-bold text-foreground fl-plan-popular">
                          {row.yearly}
                        </td>
                        <td className="font-mono text-xs sm:text-sm text-foreground">{row.lifetime}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td />
                      <td>
                        <Link
                          id="plan-cta-core"
                          href="/subjects"
                          className="ink-btn block text-center bg-background text-foreground font-mono text-xs font-bold uppercase py-2.5 px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                        >
                          Start Free
                        </Link>
                      </td>
                      <td>
                        <Link
                          id="plan-cta-monthly"
                          href="/pricing"
                          className="ink-btn block text-center bg-background text-foreground font-mono text-xs font-bold uppercase py-2.5 px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                        >
                          Monthly
                        </Link>
                      </td>
                      <td className="fl-plan-popular">
                        <Link
                          id="plan-cta-annual"
                          href="/pricing"
                          className="ink-btn-gold ink-btn-swoosh block text-center font-mono text-xs font-bold uppercase py-2.5 px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                        >
                          Annual
                        </Link>
                      </td>
                      <td>
                        <Link
                          id="plan-cta-lifetime"
                          href="/pricing"
                          className="ink-btn block text-center bg-background text-foreground font-mono text-xs font-bold uppercase py-2.5 px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                        >
                          Lifetime
                        </Link>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 09 · FINALS READY (INVERTED, TALL - FAQS + FOOTER)
            ========================================================== */}
        <div
          id="s-09"
          className="fold-wrap fold-wrap-tall"
          style={{ zIndex: 90 }}
          data-scene-idx="8"
          data-tempo="150"
          data-label="09 / 09 · FINALS READY"
        >
          <section className="fold-sheet fold-tall tex-obsidian text-background flex flex-col justify-between px-6 pt-24 pb-12">
            <FoldHinge fillClass="fill-foreground" />

            <div className="max-w-4xl mx-auto w-full space-y-14">
              <div className="space-y-4">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-background border-l-2 border-primary pl-2.5">
                  {"//"} SCENE 09 · FINALS READY
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-6xl text-background leading-[1.02]">
                  Stop re-reading. Start retrieving.
                </h2>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <FinalCtaButton />
                  <Link
                    id="s09-read-guide"
                    href="/guide"
                    className="ink-btn-inverted font-mono text-xs sm:text-sm font-bold tracking-[0.14em] uppercase px-6 py-3.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                  >
                    Read Protocol Guide →
                  </Link>
                </div>
              </div>

              <div className="space-y-4">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-background/70">
                  FREQUENT QUESTIONS
                </p>
                <FaqAccordion />
              </div>
            </div>

            <footer className="max-w-4xl mx-auto w-full pt-12 mt-14 border-t border-background/20 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-background/70">
              <span>FINALIST · MASTERY PROTOCOL</span>
              <nav className="flex flex-wrap gap-5" aria-label="Footer links">
                <Link
                  href="/subjects"
                  className="py-1.5 inline-flex items-center min-h-[28px] hover:text-background hover:underline decoration-primary decoration-2 underline-offset-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  Subjects
                </Link>
                <Link
                  href="/pricing"
                  className="py-1.5 inline-flex items-center min-h-[28px] hover:text-background hover:underline decoration-primary decoration-2 underline-offset-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  Pricing
                </Link>
                <Link
                  href="/guide"
                  className="py-1.5 inline-flex items-center min-h-[28px] hover:text-background hover:underline decoration-primary decoration-2 underline-offset-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  Guide
                </Link>
                <Link
                  href="/analytics"
                  className="py-1.5 inline-flex items-center min-h-[28px] hover:text-background hover:underline decoration-primary decoration-2 underline-offset-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  Telemetry
                </Link>
                <a
                  href="https://github.com/AhmedNasser-bug/finals-qb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 inline-flex items-center min-h-[28px] hover:text-background hover:underline decoration-primary decoration-2 underline-offset-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  GitHub
                </a>
              </nav>
            </footer>
          </section>
        </div>
      </main>
    </FoldEngine>
  )
}
