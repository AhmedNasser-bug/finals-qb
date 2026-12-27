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

function FoldHinge({ fillColor }: { fillColor: string }) {
  return (
    <div className="fold-hinge" aria-hidden="true">
      <svg className="w-full h-full block ink-boil" viewBox="0 0 1440 24" preserveAspectRatio="none">
        <path
          d="M0,14 L120,4 L260,18 L410,6 L570,19 L740,5 L910,17 L1080,6 L1260,18 L1440,8 L1440,24 L0,24 Z"
          fill={fillColor}
        />
        <path
          d="M0,14 L120,4 L260,18 L410,6 L570,19 L740,5 L910,17 L1080,6 L1260,18 L1440,8"
          fill="none"
          stroke="#E5A900"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  )
}

export function LandingPage() {
  return (
    <FoldEngine>
      <main id="fold-stage">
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
            >
              <span className="font-serif font-black text-[23vw] tracking-tight text-black/[0.045] leading-none">
                FINALIST
              </span>
            </div>

            {/* Twitchy Exam Stopwatch & Resting Pencil Etching */}
            <div
              className="p-layer pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.22] ink-boil-twitch"
              data-depth="-0.12"
              aria-hidden="true"
            >
              <svg className="w-[340px] sm:w-[560px] h-auto" viewBox="0 0 460 420" fill="none" stroke="#0D0D0C" strokeWidth="2">
                <rect x="210" y="34" width="40" height="16" rx="2" strokeWidth="2.2" />
                <line x1="230" y1="50" x2="230" y2="68" strokeWidth="2.5" />
                <path d="M312 88 L328 72 M320 64 L336 80" strokeWidth="2.2" />
                <circle cx="230" cy="200" r="132" strokeWidth="2.5" />
                <circle cx="230" cy="200" r="114" stroke="#E5A900" strokeWidth="2" strokeDasharray="6 5" />
                <path d="M230 86 V102 M344 200 H328 M230 314 V298 M116 200 H132" strokeWidth="2.6" />
                <path d="M230 96 A104 104 0 0 1 322 152" stroke="#E5A900" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
                <line x1="230" y1="200" x2="230" y2="122" strokeWidth="3" strokeLinecap="round" />
                <line x1="230" y1="200" x2="294" y2="168" stroke="#E5A900" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="230" cy="200" r="7" fill="#0D0D0C" />
                <path d="M62 356 H398 M86 374 H374" strokeWidth="2.2" />
                <path d="M98 342 L152 342 L162 348 L152 354 L98 354 Z" strokeWidth="1.8" />
              </svg>
            </div>

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-8">
              <p className="font-mono text-xs tracking-[0.24em] uppercase fl-text-ink-muted">
                {"//"} ACT I · BUILT FOR FINALS WEEK
              </p>

              <h1 className="font-serif font-black text-5xl sm:text-7xl lg:text-8xl leading-[0.98] tracking-tight fl-text-ink">
                Rehearse under{" "}
                <span className="relative inline-block italic">
                  pressure.
                  <svg
                    className="reveal-svg absolute -bottom-2 left-0 w-full h-5 pointer-events-none ink-boil-twitch"
                    viewBox="0 0 320 26"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      className="draw-path"
                      d="M6 19 C85 8, 210 6, 314 15 C225 22, 110 23, 18 24"
                      stroke="#E5A900"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-base sm:text-xl fl-text-ink-muted max-w-xl mx-auto leading-relaxed">
                Turn your lecture notes into timed practice exams. Keep your study decks forever,
                drill offline, and skip the bloated apps.
              </p>

              <HeroActionButtons />
            </div>

            <div className="absolute bottom-7 inset-x-0 text-center font-mono text-[11px] tracking-[0.2em] uppercase fl-text-ink-muted">
              10 SUBJECTS · 768 PRACTICE QUESTIONS · WORKS OFFLINE
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 02 · ACT II: INSTANT PRACTICE (OBSIDIAN)
            ========================================================== */}
        <div
          id="s-02"
          className="fold-wrap"
          style={{ zIndex: 20 }}
          data-scene-idx="1"
          data-tempo="145"
          data-label="02 / 09 · PRACTICE"
        >
          <section className="fold-sheet tex-obsidian fl-text-paper flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#0D0D0C" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -left-8 top-12 font-serif font-black text-[20vw] text-white/[0.04] leading-none"
              data-depth="-0.20"
            >
              00:48
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-gold">
                  {"//"} SCENE 02 · INSTANT PRACTICE
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-paper leading-[1.05]">
                  No waiting.
                  <br />
                  Pure focus.
                </h2>
                <p className="text-base text-white/75 leading-relaxed">
                  No loading spinners between stems. Local-first state responds on the exact
                  keystroke: press 1 to 4, verify the kernel diagram, and race the 00:48 clock.
                </p>
                <div className="pt-2">
                  <Link
                    id="s02-try-sysprog"
                    href="/?subject=system-programming"
                    className="ink-btn-gold inline-block font-mono text-xs font-bold tracking-[0.14em] uppercase px-5 py-3 rounded-sm fl-focus-ring"
                  >
                    Open System Programming →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 p-layer" data-depth="-0.08">
                <div className="ink-frame-dark fl-bg-ink p-5 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[11px] tracking-[0.14em] uppercase">
                    <span className="fl-text-gold">FINALIST // SPEEDRUN</span>
                    <span className="text-white/70">Q24 OF 40 · 00:48</span>
                  </div>

                  <p className="font-sans font-semibold text-lg sm:text-xl fl-text-paper leading-snug m-0">
                    Which hardware event transitions a dual-mode CPU from User Mode (1) into
                    Kernel Mode (0)?
                  </p>

                  <div className="space-y-2.5 font-mono text-xs sm:text-sm">
                    <div className="fl-bg-gold fl-text-ink border-2 fl-border-ink px-4 py-2.5 font-bold flex items-center justify-between">
                      <span>[1] Hardware interrupt, trap, or syscall</span>
                      <span>✓</span>
                    </div>
                    <div className="border border-white/25 px-4 py-2.5 text-white/65">
                      [2] Buffered standard C string library call
                    </div>
                    <div className="border border-white/25 px-4 py-2.5 text-white/65">
                      [3] Local stack frame variable write
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/15 flex items-center justify-between font-mono text-[11px] text-white/60">
                    <span>LATENCY LOGGED: 1,420 MS · OPTIMAL</span>
                    <span className="fl-text-gold">GRADE PACE: S+</span>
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
          <section className="fold-sheet tex-paper-deep fl-text-ink flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#E7E1D2" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -right-4 bottom-8 font-serif font-black text-[22vw] text-black/[0.045] leading-none"
              data-depth="-0.18"
            >
              JSON
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 p-layer order-2 lg:order-1" data-depth="-0.08">
                <div className="ink-frame fl-bg-paper p-5 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b-2 fl-border-ink pb-3 font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
                    <span>SCHEMA: FULLSUBJECTDATA</span>
                    <span className="fl-bg-gold px-2 py-0.5 border fl-border-ink">LOCAL STORAGE</span>
                  </div>

                  <pre className="font-mono text-xs leading-relaxed fl-text-ink overflow-x-auto m-0">
{`{
  "id": "system-programming",
  "questions": [ 200 stems + Mermaid ],
  "flashcards": [ 42 SM-2 items ],
  "terminology": { 21 categories },
  "achievements": [ unlocked locally ]
}`}
                  </pre>

                  <div className="pt-3 border-t-2 fl-border-ink flex items-center justify-between font-mono text-[11px] fl-text-ink-muted">
                    <span>ZERO VENDOR LOCK-IN</span>
                    <span>EXPORT JSON ANYTIME</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5 order-1 lg:order-2">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-ink-muted">
                  {"//"} SCENE 03 · KEEP YOURS
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-ink leading-[1.05]">
                  Own every deck.
                  <br />
                  Forever.
                </h2>
                <p className="text-base fl-text-ink-muted leading-relaxed">
                  No paywalled flashcard hostage tricks. Every course is a clean, inspectable
                  JSON file stored right inside your browser so your exam archive survives any
                  semester.
                </p>
                <div className="pt-2">
                  <Link
                    id="s03-import-json"
                    href="/subjects"
                    className="ink-btn inline-block fl-bg-paper fl-text-ink font-mono text-xs font-bold tracking-[0.14em] uppercase px-5 py-3 rounded-sm fl-focus-ring"
                  >
                    Open JSON Importer →
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==========================================================
            SCENE 04 · SHARE CLASS (OBSIDIAN - COHORT #SHARE= LINK)
            ========================================================== */}
        <div
          id="s-04"
          className="fold-wrap"
          style={{ zIndex: 40 }}
          data-scene-idx="3"
          data-tempo="125"
          data-label="04 / 09 · SHARE CLASS"
        >
          <section className="fold-sheet tex-obsidian fl-text-paper flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#0D0D0C" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute left-4 bottom-8 font-serif font-black text-[18vw] text-white/[0.04] leading-none"
              data-depth="-0.20"
            >
              #SHARE
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-gold">
                  {"//"} SCENE 04 · SHARE CLASS
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-paper leading-[1.05]">
                  One link equips the lecture hall.
                </h2>
                <p className="text-base text-white/75 leading-relaxed">
                  Compress a 200-question deck into a self-contained <code className="fl-text-gold">#share=</code>{" "}
                  URL or scannable QR card. Classmates open the link and drill offline in one click.
                </p>
              </div>

              <div className="lg:col-span-7 p-layer" data-depth="-0.08">
                <div className="ink-frame-dark fl-bg-ink p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                  {/* Twitchy Constellation Broadcast SVG */}
                  <svg
                    className="w-36 h-36 shrink-0 ink-boil-twitch"
                    viewBox="0 0 160 160"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="80" cy="80" r="64" stroke="#E5A900" strokeWidth="2" strokeDasharray="5 4" />
                    <circle cx="80" cy="80" r="36" stroke="#F4F1E8" strokeWidth="1.5" opacity="0.6" />
                    <polygon points="80,58 99,80 80,102 61,80" fill="#E5A900" stroke="#0D0D0C" strokeWidth="2" />
                    <circle cx="80" cy="16" r="5" fill="#F4F1E8" />
                    <circle cx="144" cy="80" r="5" fill="#F4F1E8" />
                    <circle cx="80" cy="144" r="5" fill="#F4F1E8" />
                    <circle cx="16" cy="80" r="5" fill="#F4F1E8" />
                  </svg>

                  <div className="space-y-3 min-w-0 w-full">
                    <span className="inline-block font-mono text-[10px] font-bold tracking-[0.16em] uppercase fl-bg-gold fl-text-ink px-2 py-0.5">
                      ZERO-BACKEND HANDOFF
                    </span>
                    <p className="font-mono text-xs text-white/85 break-all m-0 border border-white/20 p-3">
                      /subjects#share=eJx9kMtqwzAQRX9l0NoW...
                    </p>
                    <p className="font-mono text-[11px] text-white/55 m-0">
                      BUILD ONCE · VALIDATED ON IMPORT · QR CODE READY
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
          <section className="fold-sheet tex-paper fl-text-ink flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#F4F1E8" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute right-6 top-16 font-serif font-black text-[20vw] text-black/[0.045] leading-none"
              data-depth="-0.18"
            >
              A4
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 p-layer order-2 lg:order-1" data-depth="-0.08">
                <div className="grid grid-cols-2 gap-4">
                  <div className="ink-frame fl-bg-paper p-4 space-y-2">
                    <span className="font-mono text-[10px] font-bold tracking-widest uppercase fl-text-ink-muted">
                      STEM MATH
                    </span>
                    <p className="font-mono text-sm font-bold fl-text-ink m-0">
                      R(t) = e^(-t / S)
                    </p>
                    <p className="text-xs fl-text-ink-muted m-0">
                      KaTeX equations + strict Mermaid diagrams.
                    </p>
                  </div>

                  <div className="ink-frame fl-bg-paper p-4 space-y-2" dir="rtl">
                    <span className="font-mono text-[10px] font-bold tracking-widest uppercase fl-text-ink-muted">
                      ARABIC RTL
                    </span>
                    <p className="font-sans text-sm font-bold fl-text-ink m-0">
                      دراسة الجدوى الاقتصادية
                    </p>
                    <p className="text-xs fl-text-ink-muted m-0">
                      دعم كامل للاتجاه من اليمين لليسار.
                    </p>
                  </div>

                  <div className="ink-frame fl-bg-paper p-4 space-y-2 col-span-2">
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-widest uppercase">
                      <span>10 THEMES · 4 LAYOUTS · A4 PRINT PACKET</span>
                      <span className="fl-text-ink">INK-FRIENDLY</span>
                    </div>
                    <p className="text-xs sm:text-sm fl-text-ink-muted m-0">
                      Switch between Paper Mono, Amber Phosphor, Nordic Glacier, or Solar Parchment,
                      or print an entire subject cleanly to A4 paper.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5 order-1 lg:order-2">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-ink-muted">
                  {"//"} SCENE 05 · FOCUS &amp; PRINT
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-ink leading-[1.05]">
                  Built for STEM proofs, RTL, and paper.
                </h2>
                <p className="text-base fl-text-ink-muted leading-relaxed">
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
          <section className="fold-sheet tex-paper-deep fl-text-ink flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#E7E1D2" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -left-4 bottom-8 font-serif font-black text-[24vw] text-black/[0.045] leading-none"
              data-depth="-0.20"
            >
              $0
            </div>

            <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 min-w-0 space-y-5">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-ink-muted">
                  {"//"} SCENE 06 · ANY AI $0
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-ink leading-[1.05]">
                  Bring your own AI. Pay zero.
                </h2>
                <p className="text-base fl-text-ink-muted leading-relaxed">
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
            SCENE 07 · STUDY MAP (OBSIDIAN, TALL - 7 MODES & 9 COURSES)
            ========================================================== */}
        <div
          id="s-07"
          className="fold-wrap fold-wrap-tall"
          style={{ zIndex: 70 }}
          data-scene-idx="6"
          data-tempo="95"
          data-label="07 / 09 · STUDY MAP"
        >
          <section className="fold-sheet fold-tall tex-obsidian fl-text-paper flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#0D0D0C" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute right-2 top-12 font-serif font-black text-[20vw] text-white/[0.04] leading-none"
              data-depth="-0.16"
            >
              7×9
            </div>

            <div className="relative z-10 max-w-6xl mx-auto w-full space-y-10">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-gold">
                  {"//"} SCENE 07 · STUDY MAP
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-paper leading-[1.05]">
                  Seven drills. Nine ready courses.
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: 7 Modes */}
                <div className="lg:col-span-5 ink-frame-dark fl-bg-ink p-5 sm:p-6 space-y-3">
                  <div className="font-mono text-[11px] font-bold tracking-[0.16em] uppercase fl-text-gold border-b border-white/15 pb-2.5">
                    7 EXECUTION MODES
                  </div>
                  <div className="divide-y divide-white/15">
                    {STUDY_MODES_LIST.map((m) => (
                      <div key={m.name} className="py-2.5 flex items-baseline justify-between gap-3">
                        <div>
                          <span className="font-sans font-bold text-sm fl-text-paper">{m.name}</span>
                          <p className="text-xs text-white/60 m-0">{m.desc}</p>
                        </div>
                        <span className="font-mono text-[10px] fl-text-gold shrink-0">{m.tag}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: 10 Preloaded Subjects */}
                <div className="lg:col-span-7 ink-frame-dark fl-bg-ink p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold tracking-[0.16em] uppercase fl-text-gold border-b border-white/15 pb-2.5">
                    <span>10 PRELOADED COURSES</span>
                    <span>768 QS · 284 CARDS</span>
                  </div>
                  <div className="divide-y divide-white/15">
                    {PRELOADED_COURSES.map((c) => (
                      <Link
                        key={c.id}
                        id={`map-course-${c.id}`}
                        href={`/?subject=${encodeURIComponent(c.id)}`}
                        className="py-2.5 flex items-center justify-between gap-3 hover:text-[#F7C600] transition-colors group fl-focus-ring"
                      >
                        <span className="font-sans font-semibold text-sm fl-text-paper group-hover:text-[#F7C600]">
                          {c.name}
                        </span>
                        <span className="font-mono text-[11px] text-white/65 shrink-0">
                          {c.questions} Qs · {c.flashcards} Cards →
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
          className="fold-wrap fold-wrap-tall"
          style={{ zIndex: 80 }}
          data-scene-idx="7"
          data-tempo="120"
          data-label="08 / 09 · PLANS"
        >
          <section className="fold-sheet fold-tall tex-paper fl-text-ink flex items-center justify-center px-6 py-24">
            <FoldHinge fillColor="#F4F1E8" />
            <div className="fold-shade" />

            <div
              className="p-layer pointer-events-none select-none absolute -left-4 top-12 font-serif font-black text-[18vw] text-black/[0.04] leading-none"
              data-depth="-0.16"
            >
              PLANS
            </div>

            <div className="relative z-10 max-w-6xl mx-auto w-full space-y-8">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-ink-muted">
                  {"//"} SCENE 08 · PLANS
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-5xl fl-text-ink leading-[1.05]">
                  Core engine is $0 forever.
                </h2>
                <p className="text-base fl-text-ink-muted m-0">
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
                        <span className="font-mono text-[10px] fl-bg-ink fl-text-gold px-1.5 py-0.5 align-middle ml-1">
                          POPULAR
                        </span>
                      </th>
                      <th scope="col">Lifetime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PRICING_ROWS.map((row) => (
                      <tr key={row.feature}>
                        <td className="font-semibold text-sm fl-text-ink">{row.feature}</td>
                        <td className="font-mono text-xs sm:text-sm fl-text-ink">{row.core}</td>
                        <td className="font-mono text-xs sm:text-sm fl-text-ink">{row.monthly}</td>
                        <td className="font-mono text-xs sm:text-sm font-bold fl-text-ink fl-plan-popular">
                          {row.yearly}
                        </td>
                        <td className="font-mono text-xs sm:text-sm fl-text-ink">{row.lifetime}</td>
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
                          className="ink-btn block text-center fl-bg-paper fl-text-ink font-mono text-xs font-bold uppercase py-2.5 px-3 fl-focus-ring"
                        >
                          Start Free
                        </Link>
                      </td>
                      <td>
                        <Link
                          id="plan-cta-monthly"
                          href="/pricing"
                          className="ink-btn block text-center fl-bg-paper fl-text-ink font-mono text-xs font-bold uppercase py-2.5 px-3 fl-focus-ring"
                        >
                          Monthly
                        </Link>
                      </td>
                      <td className="fl-plan-popular">
                        <Link
                          id="plan-cta-annual"
                          href="/pricing"
                          className="ink-btn-gold block text-center font-mono text-xs font-bold uppercase py-2.5 px-3 fl-focus-ring"
                        >
                          Annual
                        </Link>
                      </td>
                      <td>
                        <Link
                          id="plan-cta-lifetime"
                          href="/pricing"
                          className="ink-btn block text-center fl-bg-paper fl-text-ink font-mono text-xs font-bold uppercase py-2.5 px-3 fl-focus-ring"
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
            SCENE 09 · FINALS READY (OBSIDIAN, TALL - FAQS + FOOTER)
            ========================================================== */}
        <div
          id="s-09"
          className="fold-wrap fold-wrap-tall"
          style={{ zIndex: 90 }}
          data-scene-idx="8"
          data-tempo="150"
          data-label="09 / 09 · FINALS READY"
        >
          <section className="fold-sheet fold-tall tex-obsidian fl-text-paper flex flex-col justify-between px-6 pt-24 pb-12">
            <FoldHinge fillColor="#0D0D0C" />

            <div className="max-w-4xl mx-auto w-full space-y-14">
              <div className="space-y-4">
                <p className="font-mono text-xs tracking-[0.2em] uppercase fl-text-gold">
                  {"//"} SCENE 09 · FINALS READY
                </p>
                <h2 className="font-serif font-black text-4xl sm:text-6xl fl-text-paper leading-[1.02]">
                  Stop re-reading. Start retrieving.
                </h2>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <FinalCtaButton />
                  <Link
                    id="s09-read-guide"
                    href="/guide"
                    className="ink-btn-paper font-mono text-xs sm:text-sm font-bold tracking-[0.14em] uppercase px-6 py-3.5 rounded-sm fl-focus-ring"
                  >
                    Read Protocol Guide →
                  </Link>
                </div>
              </div>

              <div className="space-y-4">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-white/60">
                  FREQUENT QUESTIONS
                </p>
                <FaqAccordion />
              </div>
            </div>

            <footer className="max-w-4xl mx-auto w-full pt-12 mt-14 border-t border-white/20 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-white/60">
              <span>FINALIST · MASTERY PROTOCOL</span>
              <nav className="flex flex-wrap gap-5" aria-label="Footer links">
                <Link href="/subjects" className="hover:text-[#F7C600] transition-colors">
                  Subjects
                </Link>
                <Link href="/pricing" className="hover:text-[#F7C600] transition-colors">
                  Pricing
                </Link>
                <Link href="/guide" className="hover:text-[#F7C600] transition-colors">
                  Guide
                </Link>
                <Link href="/analytics" className="hover:text-[#F7C600] transition-colors">
                  Telemetry
                </Link>
                <a
                  href="https://github.com/AhmedNasser-bug/finals-qb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F7C600] transition-colors"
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
