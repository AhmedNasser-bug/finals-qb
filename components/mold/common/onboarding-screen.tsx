"use client"

import { useState } from "react"
import { GAME_MODES } from "@/lib/mold-types"
import { cn } from "@/lib/utils"
import dynamic from "next/dynamic"
import { Footer } from "@/components/mold/common/footer"
import type { FullSubjectData, GameMode } from "@/lib/mold-types"

const SubjectImporter = dynamic(
  () => import("@/components/mold/subject/subject-importer").then((mod) => mod.SubjectImporter),
  { ssr: false }
)

interface ModeCardProps {
  mode: GameMode;
}

interface OnboardingScreenProps {
  onSubjectAdded: (subject: FullSubjectData) => void
}

type OnboardingStep = "welcome" | "add-subject"

export function OnboardingScreen({ onSubjectAdded }: OnboardingScreenProps) {
  const [step, setStep] = useState<OnboardingStep>("welcome")
  const [showImporter, setShowImporter] = useState(false)

  function handleImport(subject: FullSubjectData) {
    setShowImporter(false)
    onSubjectAdded(subject)
  }

  return (
    <>
      <div className="min-h-screen tex-surface text-foreground flex flex-col animate-fade-in">

        {/* Top bar */}
        <header className="border-b-2 border-frame px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 bg-surface-deep">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-sm border-2 border-frame bg-primary text-primary-foreground flex items-center justify-center shrink-0 ink-boil">
              <ProtocolIcon />
            </div>
            <div className="min-w-0">
              <p className="font-serif text-base font-black tracking-tight text-foreground leading-none">
                FINALIST
              </p>
              <p className="text-[10px] font-mono text-muted-foreground tracking-[0.14em] uppercase mt-0.5">
                STUDY SYSTEM
              </p>
            </div>
          </div>
          <span className="ink-stamp bg-card text-foreground px-2.5 py-1 text-[10px] leading-none">
            NO SUBJECTS LOADED
          </span>
        </header>

        <main className="flex-1 flex flex-col items-center justify-start max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 gap-10 sm:gap-12">

          {step === "welcome" && (
            <>
              {/* Hero */}
              <div className="flex flex-col items-center text-center gap-4 max-w-xl">
                <div className="w-16 h-16 rounded-sm ink-frame-sm bg-primary text-primary-foreground flex items-center justify-center ink-boil">
                  <TargetIcon />
                </div>
                <div className="flex flex-col gap-2">
                  <h1 className="font-serif text-3xl sm:text-4xl font-black tracking-tight leading-[1.05] text-balance text-foreground">
                    Welcome to Mastery Protocol
                  </h1>
                  <p className="font-sans text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
                    A high-performance, offline-first quiz engine. Import any subject as a JSON
                    file and master it across 7 distinct study modes — no account, no server, no tracking.
                  </p>
                </div>
              </div>

              {/* Mode guide */}
              <div className="w-full flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-0.5 bg-frame/30" />
                  <span className="ink-stamp bg-foreground text-background px-2.5 py-0.5 text-[10px] leading-none">
                    Study Modes
                  </span>
                  <div className="flex-1 h-0.5 bg-frame/30" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {GAME_MODES.map((mode) => (
                    <ModeCard key={mode.id} mode={mode} />
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep("add-subject")}
                  aria-label="Get Started"
                  title="Get Started"
                  className="ink-btn-primary font-mono text-xs sm:text-sm font-bold tracking-[0.14em] uppercase px-8 py-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Get Started
                </button>
                <p className="text-xs text-muted-foreground font-mono text-center">
                  You will import your first subject on the next step
                </p>
              </div>
            </>
          )}

          {step === "add-subject" && (
            <div className="w-full flex flex-col items-center gap-8">
              {/* Back link */}
              <div className="self-start">
                <button
                  type="button"
                  onClick={() => setStep("welcome")}
                  aria-label="Go back to welcome screen"
                  title="Go back to welcome screen"
                  className="ink-btn bg-card text-foreground hover:bg-secondary inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-[0.12em] rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <ChevronLeftIcon />
                  Back
                </button>
              </div>

              {/* Header */}
              <div className="flex flex-col items-center text-center gap-3 max-w-lg">
                <h2 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-foreground text-balance leading-tight">
                  Add Your First Subject
                </h2>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed text-pretty">
                  Finalist runs entirely in your browser. Subjects are stored as JSON and kept in
                  local storage — nothing is ever sent to a server.
                </p>
              </div>

              {/* How it works */}
              <div className="w-full max-w-lg flex flex-col gap-3">
                {ONBOARDING_STEPS.map((s, i) => (
                  <div key={i} className="ink-frame-sm bg-card flex gap-4 p-4 rounded-sm">
                    <div className="shrink-0 w-8 h-8 rounded-sm border-2 border-frame bg-primary text-primary-foreground flex items-center justify-center">
                      <span className="text-xs font-mono font-bold tabular-nums">{i + 1}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <p className="font-sans text-sm font-bold text-foreground">{s.title}</p>
                      <p className="font-sans text-xs text-muted-foreground leading-relaxed">{s.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Import CTA */}
              <button
                type="button"
                onClick={() => setShowImporter(true)}
                aria-label="Import JSON Subject"
                title="Import JSON Subject"
                className="ink-btn-primary font-mono text-xs sm:text-sm font-bold tracking-[0.14em] uppercase px-8 py-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Import JSON Subject
              </button>
            </div>
          )}
        </main>

        <Footer />
      </div>

      {showImporter && (
        <SubjectImporter
          onImport={handleImport}
          onCancel={() => setShowImporter(false)}
          existingIds={[]}
        />
      )}
    </>
  )
}

// ─── Static data ──────────────────────────────────────────────────────────────

const ONBOARDING_STEPS = [
  {
    title: "Copy the AI Prompt",
    body: 'Inside the importer, copy the ready-made prompt. Replace "[YOUR TOPIC HERE]" with your subject — e.g. "Human Anatomy", "JavaScript Fundamentals", "World War II".',
  },
  {
    title: "Generate JSON with any AI",
    body: "Paste the prompt into ChatGPT, Claude, Gemini, or any capable LLM. It will return a fully structured JSON dataset with questions, flashcards, and achievements matching the required schema.",
  },
  {
    title: "Paste and verify",
    body: "Copy the AI response and paste it into the importer. Finalist validates every field in real time — question count, difficulty spread, achievement conditions — and shows a preview before you confirm.",
  },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function ModeCard({ mode }: ModeCardProps) {
  const isChallenge = mode.category === "challenge"

  return (
    <div
      className={cn(
        "ink-frame-sm bg-card flex gap-3 p-4 rounded-sm border-l-4",
        isChallenge ? "border-l-status-danger" : "border-l-status-success"
      )}
    >
      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-serif text-base font-bold text-foreground leading-tight">
            {mode.label}
          </p>
          <span
            className={cn(
              "ink-stamp px-1.5 py-0.5 text-[10px] leading-none shrink-0",
              isChallenge
                ? "bg-status-danger text-status-danger-foreground"
                : "bg-status-success text-status-success-foreground"
            )}
          >
            {isChallenge ? "! " : "✓ "}
            {mode.tag}
          </span>
        </div>
        <p className="font-sans text-xs text-muted-foreground leading-relaxed">
          {mode.description}
        </p>
      </div>
    </div>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ProtocolIcon() {
  return (
    <svg className="w-5 h-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
    </svg>
  )
}

function TargetIcon() {
  return (
    <svg className="w-7 h-7" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function ChevronLeftIcon() {
  return (
    <svg className="w-3.5 h-3.5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}
