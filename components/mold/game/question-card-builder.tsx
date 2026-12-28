"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import DOMPurify from "isomorphic-dompurify"
import { useQuestionCard, QuestionCardContext } from "@/lib/question-card-context"
import { calculateGrade, formatLabel, gradeColor, hasVisual } from "@/lib/mold-types"
import { parseRichTextParts } from "@/components/mold/common/rich-text"
import { renderMath } from "@/lib/utils/math-renderer"
import { MermaidDiagram } from "@/components/mold/common/mermaid-diagram"
import { CheckCircleIcon, RadioIcon, LightbulbIcon, XIcon } from "@/components/mold/game/game-icons"

// ─── Main Compound Component Object ──────────────────────────────────────────

export const QuestionCard = {
  Provider: QuestionCardProvider,
  Frame: QuestionCardFrame,
  Header: QuestionCardHeader,
  Counter: QuestionCardCounter,
  Telemetry: QuestionCardTelemetry,
  Specimen: QuestionCardSpecimen,
  HtmlContent: QuestionCardHtmlContent,
  MermaidDiagram: QuestionCardMermaidDiagram,
  Options: QuestionCardOptions,
  Footer: QuestionCardFooter,
}

// ─── Provider & Frame ──────────────────────────────────────────────────────────

function QuestionCardProvider({
  children,
  value,
}: {
  children: React.ReactNode
  value: import("@/lib/question-card-context").QuestionCardContextValue
}) {
  return (
    <QuestionCardContext.Provider value={value}>
      {children}
    </QuestionCardContext.Provider>
  )
}

function QuestionCardFrame({ children }: { children: React.ReactNode }) {
  const { state } = useQuestionCard()
  const streak = state.streak ?? 0

  // Dynamic archival ink top stripe for streak milestones (zero blur, zero glow)
  const isSupercharged = streak >= 10
  const isCombustion = streak >= 5 && streak < 10

  return (
    <div key={state.currentQuestion?.id} className="flex flex-col flex-1 min-h-0 animate-ink-snap w-full h-full">
      <div
        className={cn(
          "ink-frame relative bg-card flex flex-col flex-1 min-h-0 rounded-sm overflow-hidden transition-colors duration-200",
          isSupercharged
            ? "border-t-[6px] border-t-status-danger"
            : isCombustion
              ? "border-t-[6px] border-t-status-warning"
              : ""
        )}
      >
        <div className="relative z-10 flex flex-col flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 gap-4 min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── Header & Telemetry ────────────────────────────────────────────────────────

function QuestionCardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between items-start shrink-0 gap-3 pb-3 border-b-2 border-frame/20">
      {children}
    </div>
  )
}

function QuestionCardCounter() {
  const { state } = useQuestionCard()
  const { currentQuestion, currentIndex } = state
  return (
    <span className="ink-stamp inline-block bg-surface-deep text-foreground px-2.5 py-1 text-[10px] tracking-[0.14em] tabular-nums break-words max-w-full min-w-0">
      CHALLENGE_ID: {formatLabel(currentQuestion.category ?? "")} #{String(currentIndex + 1).padStart(2, "0")}
    </span>
  )
}

function QuestionCardTelemetry({
  showSkills = false,
  accuracyPct = 0,
}: {
  showSkills?: boolean
  accuracyPct?: number
}) {
  const { state } = useQuestionCard()
  const { state: gameState } = useGameEngine()
  const hasAnswered = (gameState.score + gameState.wrongAnswers) > 0
  const grade = hasAnswered ? calculateGrade(accuracyPct) : "—"
  void state
  return (
    <div className="inline-flex flex-col items-end shrink-0 border-2 border-frame bg-surface-deep px-2.5 py-1 rounded-sm">
      <span
        className={cn(
          "font-mono text-3xl sm:text-4xl font-black tracking-tighter leading-none block tabular-nums",
          hasAnswered ? gradeColor(grade as import("@/lib/mold-types").LetterGrade) : "text-muted-foreground"
        )}
      >
        {grade}
      </span>
      <span className={cn(
        "font-mono text-[9px] font-bold tracking-[0.14em] uppercase",
        hasAnswered ? "text-status-success" : "text-muted-foreground"
      )}>
        {showSkills ? "MASTERY_TELEMETRY" : "CURRENT_PERFORMANCE"}
      </span>
    </div>
  )
}

// ─── Specimen & Prompt Renders ──────────────────────────────────────────────────

function QuestionCardSpecimen({ children }: { children: React.ReactNode }) {
  const { state } = useQuestionCard()
  const { currentQuestion } = state

  // Resolve diagram existence
  const hasDedicatedDiagram = !!currentQuestion.diagram
  const parts = React.useMemo(() => parseRichTextParts(currentQuestion.question), [currentQuestion.question])
  const hasInlineDiagram = !hasDedicatedDiagram && parts.some(p => p.type === "mermaid")
  const hasDiagram = hasDedicatedDiagram || hasInlineDiagram
  const diagramBelow = hasDedicatedDiagram && currentQuestion.diagramPosition === "below"

  if (hasDiagram && !diagramBelow) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-4 lg:gap-8 flex-1 min-h-0">
        {children}
      </div>
    )
  }

  return <div className="flex flex-col gap-4 flex-1 min-h-0">{children}</div>
}

function QuestionCardHtmlContent() {
  const { state } = useQuestionCard()
  const { currentQuestion } = state

  const hasDedicatedDiagram = !!currentQuestion.diagram
  const parts = React.useMemo(() => parseRichTextParts(currentQuestion.question), [currentQuestion.question])

  return (
    <div className="space-y-2 shrink-0 min-w-0">
      <h2
        dir="auto"
        className="font-serif text-xl sm:text-2xl font-bold text-foreground leading-snug tracking-tight text-pretty select-text break-words"
      >
        <span id={currentQuestion.id}>
          {hasDedicatedDiagram ? (
            <span dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(renderMath(currentQuestion.question))
            }} />
          ) : (
            parts.map((part, i) =>
              part.type === "html" ? (
                <span key={i} dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(renderMath(part.content))
                }} />
              ) : null
            )
          )}
        </span>
      </h2>
      <p className="font-mono text-[11px] font-bold text-muted-foreground uppercase tracking-[0.16em]">
        {currentQuestion.difficulty} &mdash; {currentQuestion.type === "TrueFalse" ? "True / False" : "MCQ"}
      </p>
    </div>
  )
}

function QuestionCardMermaidDiagram({ mode = "side" }: { mode?: "side" | "below" }) {
  const { state } = useQuestionCard()
  const { currentQuestion } = state

  const hasDedicatedDiagram = !!currentQuestion.diagram
  const parts = React.useMemo(() => parseRichTextParts(currentQuestion.question), [currentQuestion.question])
  const hasInlineDiagram = !hasDedicatedDiagram && parts.some(p => p.type === "mermaid")
  const hasDiagram = hasDedicatedDiagram || hasInlineDiagram

  const hasVisualLatex = !!currentQuestion.visualLatex
  const hasVisualHtml = !!currentQuestion.visualHtml
  const hasVisualActive = hasDiagram || hasVisualLatex || hasVisualHtml

  if (!hasVisualActive) return null

  let chart = currentQuestion.diagram
  if (!chart && hasInlineDiagram) {
    const mermaidPart = parts.find(p => p.type === "mermaid")
    chart = mermaidPart?.content
  }

  const diagId = `q-diag-${currentQuestion.id}-${mode}`

  const activeVisualsCount = [!!chart, hasVisualLatex, hasVisualHtml].filter(Boolean).length
  const isSingle = activeVisualsCount === 1

  const inner = (
    <div className="flex flex-col gap-2 h-full min-h-0 w-full min-w-0">
      <span className="font-mono text-[10px] font-bold tracking-[0.16em] uppercase text-muted-foreground select-none shrink-0">
        VISUAL_SPECIMEN_PANEL
      </span>
      <div className={cn(
        "flex-1 flex flex-col gap-4 pr-1 min-h-0 w-full min-w-0",
        mode === "below"
          ? "max-h-[320px] overflow-y-auto"
          : "h-full overflow-y-auto"
      )}>
        {/* Section 1: Diagram */}
        {chart && (
          <div className={cn(
            "flex flex-col gap-1.5 w-full min-w-0",
            mode === "below"
              ? isSingle
                ? "shrink-0 min-h-[280px] h-[280px]"
                : "shrink-0 min-h-[220px] h-[220px]"
              : isSingle
                ? "flex-1 min-h-0 h-full"
                : "shrink-0 min-h-[300px] h-[300px]"
          )}>
            <span className="font-mono text-[9px] font-bold tracking-[0.14em] text-muted-foreground uppercase select-none shrink-0">
              [VISUAL_1: MERMAID_DIAGRAM]
            </span>
            <div
              className="bg-surface-deep border-2 border-frame p-3 flex-1 overflow-auto rounded-sm relative w-full h-full"
            >
              <MermaidDiagram
                chart={chart}
                id={diagId}
                className="w-full h-full"
              />
            </div>
          </div>
        )}

        {/* Section 2: LaTeX (centered KaTeX display block) */}
        {hasVisualLatex && (
          <div className={cn(
            "flex flex-col gap-1.5 w-full min-w-0",
            mode === "below"
              ? isSingle
                ? "shrink-0 min-h-[280px] h-[280px]"
                : "shrink-0 min-h-[220px] h-[220px]"
              : isSingle
                ? "flex-1 min-h-0 h-full"
                : "shrink-0 min-h-[300px] h-[300px]"
          )}>
            <span className="font-mono text-[9px] font-bold tracking-[0.14em] text-muted-foreground uppercase select-none shrink-0">
              [VISUAL_2: LATEX_FORMULA]
            </span>
            <div
              className="bg-surface-deep border-2 border-frame p-4 text-center rounded-sm overflow-auto text-foreground w-full h-full flex items-center justify-center"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(renderMath(`$$${currentQuestion.visualLatex}$$`))
              }}
            />
          </div>
        )}

        {/* Section 3: HTML Block */}
        {hasVisualHtml && (
          <div className={cn(
            "flex flex-col gap-1.5 w-full min-w-0",
            mode === "below"
              ? isSingle
                ? "shrink-0 min-h-[280px] h-[280px]"
                : "shrink-0 min-h-[220px] h-[220px]"
              : isSingle
                ? "flex-1 min-h-0 h-full"
                : "shrink-0 min-h-[300px] h-[300px]"
          )}>
            <span className="font-mono text-[9px] font-bold tracking-[0.14em] text-muted-foreground uppercase select-none shrink-0">
              [VISUAL_3: SPECIMEN_HTML]
            </span>
            <div
              dir="auto"
              className="bg-surface-deep border-2 border-frame p-4 rounded-sm text-start text-sm text-foreground overflow-auto font-sans w-full h-full break-words"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(renderMath(currentQuestion.visualHtml ?? ""))
              }}
            />
          </div>
        )}
      </div>
    </div>
  )

  if (mode === "side") {
    return (
      <div className="hidden md:flex flex-col min-h-0 h-full w-full">
        {inner}
      </div>
    )
  }

  // Mobile stacked view: uses scroll container with standard margin
  return <div className="md:hidden w-full shrink-0 mb-4">{inner}</div>
}

// ─── Interactive Inputs ────────────────────────────────────────────────────────

function QuestionCardOptions({ cols = "single" }: { cols?: "single" | "split" | "auto" }) {
  const { state, actions } = useQuestionCard()
  const { currentQuestion, selectedOption, isRevealed } = state

  const hasDedicatedDiagram = !!currentQuestion.diagram
  const parts = React.useMemo(() => parseRichTextParts(currentQuestion.question), [currentQuestion.question])
  const hasDiagram = hasDedicatedDiagram || parts.some(p => p.type === "mermaid")
  const diagramBelow = hasDedicatedDiagram && currentQuestion.diagramPosition === "below"

  // Auto-resolve column split if not specified
  const computedCols = cols === "auto" 
    ? (hasDiagram && !diagramBelow ? "split" : "single")
    : cols

  return (
    <div
      className={cn(
        "grid gap-3 content-start shrink-0",
        computedCols === "split" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
      )}
      role="radiogroup"
      aria-label="Answer options"
    >
      {currentQuestion.options.map((opt, idx) => {
        const isSelected = selectedOption === opt.label
        const isCorrect = opt.label === currentQuestion.answer
        const isWrong = isRevealed && isSelected && !isCorrect
        const isDimmed = isRevealed && !isCorrect && !isSelected

        return (
          <OptionButton
            key={opt.label}
            idx={idx}
            label={opt.label}
            text={opt.text}
            isSelected={isSelected}
            isRevealed={isRevealed}
            isCorrect={isCorrect}
            isWrong={isWrong}
            isDimmed={isDimmed}
            onSelect={() => actions.selectOption(opt.label)}
          />
        )
      })}
    </div>
  )
}

interface OptionButtonProps {
  idx: number
  label: string
  text?: string
  isSelected: boolean
  isRevealed: boolean
  isCorrect: boolean
  isWrong: boolean
  isDimmed: boolean
  onSelect: () => void
}

function OptionButton({
  idx,
  label,
  text,
  isSelected,
  isRevealed,
  isCorrect,
  isWrong,
  isDimmed,
  onSelect,
}: OptionButtonProps) {
  const { state: cardState } = useQuestionCard()
  const streak = cardState.streak ?? 0
  const checkedProps = isSelected ? { "aria-checked": "true" as const } : { "aria-checked": "false" as const }

  const getFloatText = () => {
    if (streak >= 10) return `OVERDRIVE ×${streak}! ⚡`
    if (streak >= 5) return `COMBO ×${streak}! 🔥`
    return `+1 STREAK! 📈`
  }

  const ariaStatusSuffix = !isRevealed
    ? ""
    : isCorrect && isSelected
      ? ", Your answer — Correct"
      : isCorrect
        ? ", Correct answer"
        : isWrong
          ? ", Your answer — Incorrect"
          : ""

  return (
    <button
      type="button"
      role="radio"
      {...checkedProps}
      disabled={isRevealed}
      aria-label={`Option ${label}: ${text ?? label}${ariaStatusSuffix}`}
      title={`Select Option ${label} (Press ${idx + 1} or ${label})`}
      onClick={onSelect}
      className={cn(
        "relative flex items-start justify-between gap-3 p-3.5 sm:p-4 text-start w-full min-w-0 group shrink-0 cursor-pointer disabled:cursor-default",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        !isRevealed && !isSelected && "ink-btn bg-card hover:bg-secondary text-foreground border-l-4 border-l-frame",
        !isRevealed && isSelected && "ink-btn bg-primary/15 text-foreground border-l-[6px] border-l-primary",
        isRevealed && isCorrect && "bg-status-success/10 text-foreground border-2 border-status-success border-l-[6px] rounded-sm animate-ink-correct",
        isRevealed && isWrong && "bg-status-danger/10 text-foreground border-2 border-status-danger border-l-[6px] rounded-sm animate-ink-wrong",
        isDimmed && "bg-surface-deep/60 text-muted-foreground border-2 border-border rounded-sm",
      )}
    >
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn(
            "font-mono text-[10px] tracking-[0.14em] uppercase font-bold",
            !isRevealed && isSelected ? "text-foreground" :
              isRevealed && isCorrect ? "text-status-success" :
                isRevealed && isWrong ? "text-status-danger" :
                  "text-muted-foreground"
          )}>
            OPTION_{String(idx + 1).padStart(2, "0")}
          </span>
          <span
            className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-surface-deep text-foreground border-2 border-frame rounded-sm select-none leading-none"
            aria-hidden="true"
          >
            [{idx + 1}]
          </span>
          {!isRevealed && isSelected && (
            <span className="ink-stamp bg-primary text-primary-foreground px-1.5 py-0.5 text-[9px] leading-none">
              → SELECTED
            </span>
          )}
          {isRevealed && isCorrect && (
            <span className="ink-stamp bg-status-success text-status-success-foreground border-status-success px-1.5 py-0.5 text-[9px] leading-none">
              ✓ CORRECT
            </span>
          )}
          {isRevealed && isWrong && (
            <span className="ink-stamp bg-status-danger text-status-danger-foreground border-status-danger px-1.5 py-0.5 text-[9px] leading-none">
              ✕ INCORRECT
            </span>
          )}
        </div>
        <span
          dir="auto"
          className={cn(
            "font-sans text-sm leading-snug break-words min-w-0",
            !isRevealed && isSelected ? "text-foreground font-bold" :
              isRevealed && isCorrect ? "text-foreground font-bold" :
                isRevealed && isWrong ? "text-foreground font-bold" :
                  isDimmed ? "text-muted-foreground font-medium" :
                    "text-foreground font-semibold"
          )}
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(renderMath(text ?? label))
          }}
        />
      </div>
      <div className="ms-2 mt-0.5 shrink-0" aria-hidden="true">
        {isRevealed && isCorrect && <CheckCircleIcon className="w-5 h-5 text-status-success" />}
        {isRevealed && isWrong && <XIcon className="w-5 h-5 text-status-danger" />}
        {!isRevealed && isSelected && <CheckCircleIcon className="w-5 h-5 text-foreground" />}
        {!isRevealed && !isSelected && <RadioIcon className="w-5 h-5 text-muted-foreground" />}
      </div>
      {isRevealed && isCorrect && isSelected && (
        <>
          <style>{`
            @keyframes floatUp {
              0% { transform: translateY(4px); opacity: 0; }
              15% { transform: translateY(-2px); opacity: 1; }
              85% { transform: translateY(-12px); opacity: 1; }
              100% { transform: translateY(-20px); opacity: 0; }
            }
            .animate-float-up {
              animation: floatUp 1.8s ease-in-out forwards;
            }
          `}</style>
          <span
            aria-hidden="true"
            className="ink-stamp absolute -top-4 right-10 bg-primary text-primary-foreground text-[9px] font-black px-2 py-0.5 animate-float-up pointer-events-none select-none z-30"
          >
            {getFloatText()}
          </span>
        </>
      )}
    </button>
  )
}

import { useGameEngine } from "@/lib/game-engine"

// ─── Footer Explanation & Hints ─────────────────────────────────────────────────

function QuestionCardFooter({ showHint = false }: { showHint?: boolean }) {
  const { state } = useQuestionCard()
  const { state: gameState } = useGameEngine()
  const { currentQuestion, isRevealed, hintTimeRemaining } = state
  const streak = gameState.streak
  const footerRef = React.useRef<HTMLDivElement | null>(null)

  const hasHint = showHint && !!currentQuestion.hint
  const hasExplanation = isRevealed && !!currentQuestion.explanation

  React.useEffect(() => {
    if (!hasExplanation || !footerRef.current) return
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    footerRef.current.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "nearest",
    })
  }, [hasExplanation, currentQuestion.id])

  if (!hasHint && !hasExplanation) return null

  const showCountdown = hasHint && !hasExplanation && typeof hintTimeRemaining === "number"

  return (
    <div
      ref={footerRef}
      role="region"
      aria-label={hasExplanation ? "System Explanation" : "System Hint"}
      aria-live="polite"
      className={cn(
        "ink-frame-sm bg-surface-deep border-l-[6px] rounded-sm p-4 flex items-start gap-3.5 animate-slide-up shrink-0 mt-3 min-w-0",
        hasExplanation ? "border-l-status-success" : "border-l-status-info"
      )}
    >
      <LightbulbIcon
        className={cn(
          "w-5 h-5 mt-0.5 shrink-0",
          hasExplanation ? "text-status-success" : "text-status-info"
        )}
        aria-hidden="true"
      />
      <div className="space-y-2 flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn(
              "ink-stamp px-2 py-0.5 text-[10px] leading-none",
              hasExplanation
                ? "bg-status-success text-status-success-foreground border-status-success"
                : "bg-status-info text-status-info-foreground border-status-info"
            )}>
              {hasExplanation ? "✓ SYSTEM_EXPLANATION" : "? SYSTEM_HINT"}
            </span>
            {streak >= 3 && (
              <span className={cn(
                "font-mono text-[9px] font-bold uppercase tracking-[0.12em] animate-pulse tabular-nums",
                streak >= 12 ? "text-status-success" : streak >= 8 ? "text-status-danger" : streak >= 5 ? "text-status-warning" : "text-status-info"
              )}>
                {streak >= 12
                  ? `⚡ MASTERY ACTIVE ×${streak}`
                  : streak >= 8
                    ? `⚡ OVERCLOCK MODE ×${streak}`
                    : streak >= 5
                      ? `🔥 PRECISION BURST ×${streak}`
                      : `🔥 LOCKED IN ×${streak}`}
              </span>
            )}
          </div>
          {showCountdown && (
            <span className="font-mono text-[9px] text-status-warning font-bold tracking-[0.14em] uppercase animate-pulse tabular-nums">
              EXPIRING IN {hintTimeRemaining}S
            </span>
          )}
        </div>
        <p
          dir="auto"
          className="font-sans text-xs md:text-sm text-foreground leading-relaxed select-text font-medium break-words"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(renderMath(hasExplanation ? currentQuestion.explanation ?? "" : currentQuestion.hint ?? ""))
          }}
        />
      </div>
    </div>
  )
}
