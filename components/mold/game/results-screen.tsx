"use client"

import { useGameEngine } from "@/lib/game-engine"
import { formatTime, calculateGrade, calculateAccuracy, formatLabel, gradeColor, gradeBgClass } from "@/lib/mold-types"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Check, ClipboardCopy, Zap } from "lucide-react"
import {
  StatsGrid,
  SequenceMap,
  ModulePerformance,
} from "@/components/mold/game/results-screen-components"
import { SketchCard } from "@/components/mold/common/sketch-card"
import { InkTrophyMedalIllustration } from "@/components/mold/common/ink-illustrations"

import type { Question, LetterGrade } from "@/lib/mold-types"

export interface ResultsScreenProps {
  onReturnHome: () => void
  onPlayAgain: () => void
  onReDrillMistakes?: (mistakeQuestions: Question[]) => void
}

export function ResultsScreen({ onReturnHome, onPlayAgain, onReDrillMistakes }: ResultsScreenProps) {
  const { state } = useGameEngine()
  const { score, questions, bestStreak, elapsedSeconds, mode, config, hintsUsedTotal } = state

  const total = questions.length
  const answers = state.answers ?? []

  // Only count questions that were actually answered (true = correct, false = wrong).
  // Undefined entries are unanswered/skipped and must not inflate or deflate accuracy.
  const wrongCountVal = answers.filter((a) => a === false).length
  const accuracyPct = calculateAccuracy(score, wrongCountVal)
  const grade = calculateGrade(accuracyPct)

  const skipCount = answers.filter((a) => a === undefined).length

  // Accuracy bar: 10 segments, each represents 10% — filled count proportional to accuracy
  const filledSegments = Math.round((accuracyPct / 100) * 10)

  // XP yield — score-weighted formula
  const xpYield = Math.round(accuracyPct * 18 + bestStreak * 12)

  // Avg time per question in seconds (more useful than synthetic "latency" in ms)
  const answeredCount = score + wrongCountVal
  const avgTimeSec = answeredCount > 0 ? (elapsedSeconds / answeredCount).toFixed(1) : null

  // Module performance: group answered questions by category (exclude skipped/undefined entries
  // so category accuracy matches the overall score / (score + wrong) denominator).
  const categoryMap: Record<string, { correct: number; answered: number }> = {}
  questions.forEach((q, i) => {
    const cat = q.category ?? "GENERAL"
    if (!categoryMap[cat]) categoryMap[cat] = { correct: 0, answered: 0 }
    if (answers[i] !== undefined) {
      categoryMap[cat].answered++
      if (answers[i] === true) categoryMap[cat].correct++
    }
  })
  const modules = Object.entries(categoryMap).slice(0, 3).map(([cat, s], idx) => {
    const pct = s.answered > 0 ? Math.round((s.correct / s.answered) * 100) : null
    return {
      id: `MOD_${String(idx + 1).padStart(2, "0")}`,
      name: formatLabel(cat),
      pct,
      grade: pct !== null ? calculateGrade(pct) : "—",
    }
  })

  // Pixel map: array of "correct", "wrong", "skipped" for every question
  const pixels = answers.map(a => a === true ? "correct" : a === false ? "wrong" : "skipped")

  // If there are thousands of questions, cap the UI rendering to prevent lag.
  // The grade/score logic remains accurate for the full set.
  const MAX_PIXELS = 100
  if (pixels.length > MAX_PIXELS) {
    pixels.length = MAX_PIXELS
  } else {
    // Ensure we render exactly `total` pixels even if answers is somehow short (up to 100)
    while (pixels.length < Math.min(total, MAX_PIXELS)) pixels.push("skipped")
  }
  const pixelCount = pixels.length

  const [copiedSummary, setCopiedSummary] = React.useState(false)

  const handleCopySummary = React.useCallback(() => {
    const summaryText = [
      `MOLD V2 // PERFORMANCE SUMMARY`,
      `Mode: ${mode.toUpperCase()}`,
      `Grade: ${grade} (${accuracyPct}%)`,
      `Score: ${score}/${total}`,
      `Streak: ${bestStreak}`,
      `Time: ${formatTime(elapsedSeconds)}`,
      `Hints Used: ${hintsUsedTotal}`,
      `XP Earned: +${xpYield} XP`,
    ].join("\n")

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryText).then(() => {
        setCopiedSummary(true)
        setTimeout(() => setCopiedSummary(false), 2000)
      }).catch(() => {})
    }
  }, [mode, grade, accuracyPct, score, total, bestStreak, elapsedSeconds, hintsUsedTotal, xpYield])

  const mistakeQuestions = React.useMemo(() => {
    return questions.filter((_, idx) => answers[idx] === false)
  }, [questions, answers])

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return
      }
      if (e.key === "r" || e.key === "R") {
        e.preventDefault()
        if (mistakeQuestions.length > 0 && onReDrillMistakes) {
          onReDrillMistakes(mistakeQuestions)
        } else {
          onPlayAgain()
        }
      } else if (e.key === "Enter") {
        e.preventDefault()
        onPlayAgain()
      } else if (e.key === "Escape" || e.key === "h" || e.key === "H") {
        e.preventDefault()
        onReturnHome()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onPlayAgain, onReturnHome, onReDrillMistakes, mistakeQuestions])

  const gradeTextClass = gradeColor(grade as LetterGrade)
  const gradeFillClass = gradeBgClass(grade as LetterGrade)

  return (
    <div className="flex-1 tex-surface overflow-y-auto animate-fade-in">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col gap-8 md:gap-10">

        {/* ── Header ── */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-2 border-frame pb-6">
          <div className="flex flex-col gap-2.5 min-w-0 flex-1">
            <span
              className={cn(
                "ink-stamp self-start max-w-full inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] tracking-[0.14em]",
                skipCount > 0
                  ? "bg-status-warning text-status-warning-foreground"
                  : "bg-status-success text-status-success-foreground"
              )}
            >
              <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">
                {skipCount > 0 ? "SESSION ENDED" : "QUIZ COMPLETE"} // {mode.toUpperCase()} // {config.difficulty ?? "STANDARD"}
              </span>
            </span>
            <h1 className="font-serif font-black text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight text-foreground uppercase break-words">
              QUIZ RESULTS
            </h1>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
            <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
              FINAL GRADE
            </span>
            <div className="flex items-center gap-4">
              <span className={cn("font-mono text-5xl sm:text-6xl md:text-7xl font-black leading-none tabular-nums", gradeTextClass)}>
                {grade}
              </span>
              <div className="flex flex-col border-l-2 border-frame pl-3">
                <span className="font-mono text-xl text-foreground font-black tabular-nums">{accuracyPct}%</span>
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">ACCURACY</span>
              </div>
            </div>
          </div>
        </header>

        {/* ── Result header & Hard-ink Grade Stamp ── */}
        <section className="flex flex-col items-center gap-6">
          <span className="ink-stamp bg-surface-deep text-foreground px-3 py-1 text-[10px] tracking-[0.18em]">
            PERFORMANCE TELEMETRY
          </span>

          {/* Hard-ink archival stamp */}
          <SketchCard
            surface="surface"
            radius="a"
            cornerTicks
            className="-rotate-2 animate-stamp-slam"
            innerClassName="p-3 sm:p-4"
          >
            <div
              className={cn(
                "w-48 min-h-[12.5rem] sm:w-52 sm:min-h-[13.5rem] md:w-60 md:min-h-[15rem] py-4 border-2 border-dashed border-current flex flex-col items-center justify-center gap-1.5 rounded-sm bg-surface-deep/50",
                gradeTextClass
              )}
            >
              <InkTrophyMedalIllustration className="w-10 h-10 shrink-0" />
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
                EXAMINER STAMP
              </span>
              <span className="font-serif font-black leading-none tracking-tight select-none tabular-nums text-6xl sm:text-7xl md:text-8xl">
                {grade}
              </span>
              <span className="font-mono text-[10px] font-bold tracking-[0.16em] uppercase border-t border-current pt-1.5 tabular-nums">
                {accuracyPct}% VERIFIED
              </span>
            </div>
          </SketchCard>

          {/* Accuracy coefficient + segmented bar */}
          <div className="w-full max-w-2xl space-y-2">
            <div className="flex flex-wrap justify-between items-end gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                ACCURACY RATE
              </span>
              <span className={cn("font-mono text-2xl font-black tabular-nums", gradeTextClass)}>
                {accuracyPct}%
              </span>
            </div>
            {/* h-5 (20px) - border-2 (4px) - p-0.5 (4px) = 12px inner fill height */}
            <div
              role="progressbar"
              aria-valuenow={accuracyPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Accuracy rate: ${accuracyPct}%`}
              className="flex w-full gap-1 h-5 p-0.5 bg-card border-2 border-frame rounded-sm"
            >
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  className={cn(
                    "flex-1 h-full transition-colors duration-300 rounded-[1px]",
                    i < filledSegments
                      ? cn(gradeFillClass, "border border-frame/30")
                      : "bg-surface-deep border border-frame/15"
                  )}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ── Telemetry and Sequence map ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <StatsGrid
            bestStreak={bestStreak}
            elapsedSeconds={elapsedSeconds}
            avgTimeSec={avgTimeSec}
            xpYield={xpYield}
          />

          <SequenceMap
            pixels={pixels}
            total={total}
            pixelCount={pixelCount}
            score={score}
            wrongCountVal={wrongCountVal}
            skipCount={skipCount}
          />
        </div>

        {/* ── Module performance ── */}
        <ModulePerformance modules={modules} />

        {/* ── Bottom action HUD ── */}
        <footer className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t-2 border-frame">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopySummary}
              aria-label="Copy performance summary to clipboard"
              title="Copy formatted results to clipboard"
              className={cn(
                "px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                copiedSummary
                  ? "ink-frame-sm bg-status-success text-status-success-foreground"
                  : "ink-btn bg-card hover:bg-secondary text-foreground"
              )}
            >
              {copiedSummary ? (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ClipboardCopy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{copiedSummary ? "COPIED SUMMARY ✓" : "COPY SUMMARY"}</span>
            </button>
            <span className="hidden sm:inline font-mono text-[10px] font-bold text-muted-foreground tracking-[0.08em]">
              {mistakeQuestions.length > 0 ? "[R] Re-drill Mistakes • [↵] Play Again • [ESC] Home" : "[↵ / R] Play Again • [ESC / H] Home"}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            {mistakeQuestions.length > 0 && onReDrillMistakes && (
              <button
                type="button"
                onClick={() => onReDrillMistakes(mistakeQuestions)}
                aria-label={`Re-drill ${mistakeQuestions.length} mistakes (Press R)`}
                title="Immediately launch remediation session drilling only missed questions"
                className="flex-1 md:flex-none min-w-0 px-5 py-3 ink-btn bg-status-warning text-status-warning-foreground hover:bg-foreground hover:text-background font-mono text-xs font-black tracking-[0.14em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>RE-DRILL {mistakeQuestions.length} MISTAKES [R]</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReturnHome}
              aria-label="Return home (Esc or H)"
              title="Return to core dashboard (Press Esc or H)"
              className="flex-1 md:flex-none min-w-0 px-6 sm:px-8 py-3 ink-btn bg-card hover:bg-secondary text-foreground font-mono text-xs font-black tracking-[0.14em] uppercase cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              RETURN TO HOME [ESC]
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              aria-label="Play again (Enter)"
              title="Start a new session in this mode (Press Enter)"
              className="flex-1 md:flex-none min-w-0 px-8 sm:px-10 py-3 ink-btn-primary ink-btn-swoosh font-mono text-xs font-black tracking-[0.14em] uppercase cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              PLAY AGAIN [↵]
            </button>
          </div>
        </footer>

      </div>
    </div>
  )
}
