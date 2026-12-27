"use client"

import React from "react"
import type { FullSubjectData } from "@/lib/mold-types"
import { formatLabel } from "@/lib/mold-types"
import { RichText } from "@/components/mold/common/rich-text"

interface PrintLayoutProps {
  subject: FullSubjectData
}

export function PrintLayout({ subject }: PrintLayoutProps) {
  // Derive unique categories from questions to list them in the meta section
  const categories = Array.from(new Set(subject.questions.map((q) => q.category)))

  return (
    <div className="print-only p-8 font-sans bg-card text-foreground print:shadow-none">
      {/* ─── COVER / HEADER PAGE ────────────────────────────────────────── */}
      <div className="border-b-2 border-frame pb-6 mb-8 print:border-current">
        <div className="flex justify-between items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-serif tracking-tight uppercase break-words">
              {subject.name} Revision Sheet
            </h1>
            <p className="text-sm text-muted-foreground mt-1 font-mono tabular-nums">
              Generated via Finalist Study System
            </p>
          </div>
          <div className="text-right font-mono tabular-nums text-xs text-muted-foreground border-2 border-frame bg-surface-deep rounded-sm p-2 shrink-0 print:bg-transparent print:border-current print:shadow-none">
            <div>DATE: {new Date().toLocaleDateString()}</div>
            <div>QUESTIONS: {subject.questions.length}</div>
          </div>
        </div>

        <div className="mt-4 text-sm font-sans leading-relaxed max-w-3xl text-foreground">
          {subject.config.description}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="font-bold uppercase tracking-wider">CATEGORIES:</span>
          {categories.map((c) => (
            <span
              key={c}
              className="bg-surface-deep border border-border rounded-sm px-2 py-0.5 text-foreground print:bg-transparent print:border-current"
            >
              {formatLabel(c)}
            </span>
          ))}
        </div>
      </div>

      {/* ─── SECTION 1: QUESTIONS ───────────────────────────────────────── */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold font-serif uppercase tracking-wide border-b-2 border-frame pb-2 mb-6 print:border-current">
          Section 1: Questions &amp; Scenarios
        </h2>

        <div className="space-y-8">
          {subject.questions.map((q, idx) => {
            return (
              <div
                key={q.id}
                id={`q-${q.id}`}
                className="keep-together border-l-2 border-border pl-4 py-1 print:border-current"
              >
                {/* Question Header */}
                <div className="flex justify-between items-start gap-4 mb-2 font-mono tabular-nums text-xs text-muted-foreground">
                  <span className="min-w-0 flex-1 break-words">
                    QUESTION {idx + 1} // {q.difficulty.toUpperCase()} // {formatLabel(q.category).toUpperCase()}
                  </span>
                  <a
                    href={`#ans-${q.id}`}
                    className="text-status-info hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground font-bold shrink-0"
                  >
                    [Go to Answer]
                  </a>
                </div>

                {/* Question Text */}
                <div className="font-serif text-base font-semibold leading-relaxed mb-4 text-foreground">
                  <RichText content={q.question} id={`print-q-${q.id}`} />
                </div>

                {/* Options List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-2 font-sans">
                  {q.options.map((opt) => (
                    <div key={opt.label} className="flex items-start gap-2.5 text-sm">
                      <span className="font-mono tabular-nums border-2 border-frame rounded-sm w-5 h-5 flex items-center justify-center shrink-0 text-xs text-foreground print:border-current">
                        {opt.label}
                      </span>
                      <span className="leading-snug text-foreground min-w-0">{opt.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ─── SECTION 2: ANSWER KEY ──────────────────────────────────────── */}
      <div className="page-break-before pt-8">
        <h2 className="text-lg sm:text-xl font-bold font-serif uppercase tracking-wide border-b-2 border-frame pb-2 mb-6 print:border-current">
          Section 2: Answer Key &amp; Explanations
        </h2>

        <div className="space-y-8">
          {subject.questions.map((q, idx) => (
            <div
              key={`ans-key-${q.id}`}
              id={`ans-${q.id}`}
              className="keep-together border-b border-border pb-6 mb-6 print:border-current"
            >
              {/* Answer Header */}
              <div className="flex justify-between items-start gap-4 mb-3 font-mono tabular-nums text-xs text-muted-foreground">
                <span className="min-w-0 flex-1 break-words">
                  ANSWER KEY: QUESTION {idx + 1}
                </span>
                <a
                  href={`#q-${q.id}`}
                  className="text-status-info hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground font-bold shrink-0"
                >
                  [Back to Question]
                </a>
              </div>

              {/* Correct Answer */}
              <div className="flex items-center gap-3 mb-4">
                <span className="font-mono text-xs text-muted-foreground font-bold uppercase tracking-wider shrink-0">
                  CORRECT CHOICE:
                </span>
                <span className="font-mono tabular-nums text-lg font-bold border-2 border-status-success text-status-success rounded-sm w-8 h-8 flex items-center justify-center bg-surface-deep shrink-0 print:bg-transparent print:border-current print:shadow-none">
                  {q.answer}
                </span>
                <span className="text-sm font-sans font-semibold text-foreground min-w-0">
                  {q.options.find((o) => o.label === q.answer)?.text}
                </span>
              </div>

              {/* Hint Box */}
              {q.hint && (
                <div className="bg-surface-deep border-l-4 border-status-warning rounded-sm p-3 mb-3 text-sm print:bg-transparent print:border-current print:shadow-none">
                  <div className="font-mono text-xs font-bold text-status-warning uppercase tracking-wider mb-1">
                    Socratic Hint
                  </div>
                  <div className="italic font-sans text-foreground leading-relaxed">
                    <RichText content={q.hint} id={`print-h-${q.id}`} />
                  </div>
                </div>
              )}

              {/* Explanation Box */}
              {q.explanation && (
                <div className="bg-surface-deep border-l-4 border-status-info rounded-sm p-3 text-sm print:bg-transparent print:border-current print:shadow-none">
                  <div className="font-mono text-xs font-bold text-status-info uppercase tracking-wider mb-1">
                    Metacognitive Explanation
                  </div>
                  <div className="font-sans text-foreground leading-relaxed">
                    <RichText content={q.explanation} id={`print-e-${q.id}`} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
