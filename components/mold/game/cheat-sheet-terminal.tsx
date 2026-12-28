"use client"

import React, { useEffect } from "react"
import { useCheatSheet } from "@/lib/game/cheat-sheet-context"
import { formatLabel, gradeColor, hasVisual } from "@/lib/mold-types"
import DOMPurify from "isomorphic-dompurify"
import { renderMath } from "@/lib/utils/math-renderer"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

export function CheatSheetTerminal({ subjectId }: { subjectId: string }) {
  const { isOpen, setIsOpen, toggleCheatSheet, entries, clearEntries } = useCheatSheet()
  void subjectId

  // Ctrl + ` (Backtick) global keyboard toggle and capture-phase Escape dismissal when open
  // Capture phase + stopImmediatePropagation prevents GameRunner's bubble-phase listener from
  // immediately toggling the drawer back open and prevents ResultsScreen from navigating home.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && (e.key === "`" || e.key === "~")) {
        e.preventDefault()
        toggleCheatSheet()
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault()
        e.stopImmediatePropagation()
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [toggleCheatSheet, isOpen, setIsOpen])

  // Reverse entries so the most recently flagged questions appear at the top
  const reversedEntries = [...entries].reverse()

  return (
    <>
      {/* Overlay Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 ink-modal-backdrop z-40 animate-fade-in cursor-pointer"
          aria-hidden="true"
        />
      )}

      {/* Side Panel Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Review Deck Drawer"
        aria-hidden={!isOpen}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            e.stopPropagation()
            setIsOpen(false)
            return
          }
          e.stopPropagation()
        }}
        className={cn(
          "fixed top-0 right-0 z-50 h-screen w-full max-w-md md:max-w-2xl tex-surface border-l-[2.5px] border-frame flex flex-col transition-transform duration-300 transform select-text",
          isOpen ? "translate-x-0" : "translate-x-full invisible pointer-events-none"
        )}
      >
        {/* Panel Header */}
        <div className="relative z-10 tex-surface-deep border-b-2 border-frame px-4 py-4 shrink-0 flex flex-wrap justify-between items-start gap-3 font-mono">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-serif text-base sm:text-lg font-black uppercase tracking-tight text-foreground">
                STUDY DECK // REVIEW PANEL
              </span>
              <span className="ink-stamp text-[10px] px-2 py-0.5 bg-primary text-primary-foreground leading-none tabular-nums">
                {entries.length} ITEMS
              </span>
            </div>
            <p className="font-sans text-xs text-muted-foreground max-w-md leading-relaxed">
              Review full explanations for questions where you requested hints or provided incorrect responses.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={clearEntries}
                aria-label="Clear Deck"
                className="ink-btn bg-card hover:bg-status-danger hover:text-status-danger-foreground text-foreground font-mono text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-1.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Clear Deck
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close study deck review drawer"
              className="ink-btn bg-card hover:bg-primary hover:text-primary-foreground text-foreground p-1.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Panel Body / Scrollable Cards */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 min-w-0">
          {entries.length === 0 ? (
            <div className="ink-frame-sm bg-card border-dashed h-64 flex flex-col items-center justify-center rounded-sm p-6 text-center space-y-2">
              <span className="font-mono text-xl font-black text-foreground tabular-nums">0_ENTRIES</span>
              <div className="font-sans text-xs text-muted-foreground max-w-xs leading-relaxed">
                No mistakes or hint requests recorded yet. Questions you struggle with or use hints on will automatically accumulate in this deck for instant review.
              </div>
            </div>
          ) : (
            reversedEntries.map((entry) => {
              const statusStr = [
                entry.gotWrong ? "INCORRECT" : null,
                entry.hintUsed ? "HINTED" : null
              ].filter(Boolean).join(" & ")

              return (
                <div
                  key={entry.id}
                  className={cn(
                    "ink-frame-sm bg-card p-4 md:p-5 rounded-sm border-l-[6px] space-y-4 min-w-0",
                    entry.gotWrong
                      ? "border-l-status-danger"
                      : "border-l-status-warning"
                  )}
                >
                  {/* Card Meta Header */}
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className={cn(
                        "ink-stamp text-[9px] px-2 py-0.5 leading-none",
                        entry.gotWrong
                          ? "bg-status-danger text-status-danger-foreground border-status-danger"
                          : "bg-status-warning text-status-warning-foreground border-status-warning"
                      )}>
                        {entry.gotWrong ? "✕ " : "! "}{statusStr}
                      </span>
                      <span className="ink-stamp text-[9px] px-2 py-0.5 bg-surface-deep text-foreground leading-none">
                        {entry.difficulty}
                      </span>
                    </div>
                    <span className="font-mono text-[9px] font-bold text-muted-foreground uppercase tracking-[0.14em] leading-none break-words">
                      {formatLabel(entry.category)}
                    </span>
                  </div>

                  {/* Question Prompt */}
                  <div className="space-y-1 min-w-0">
                    <span className="block font-mono text-[9px] font-bold text-muted-foreground uppercase tracking-[0.14em]">
                      Question:
                    </span>
                    <p
                      dir="auto"
                      className="font-serif text-sm sm:text-base font-bold leading-snug text-foreground text-pretty break-words"
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(renderMath(entry.question))
                      }}
                    />
                  </div>

                  {/* Options List */}
                  {entry.options && entry.options.length > 0 && (
                    <div className="space-y-1.5 min-w-0">
                      <span className="block font-mono text-[9px] font-bold text-muted-foreground uppercase tracking-[0.14em]">
                        Options:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {entry.options.map((opt) => {
                          const isCorrect = opt.label === entry.answer
                          return (
                            <div
                              key={opt.label}
                              className={cn(
                                "p-2.5 border-2 rounded-sm font-mono flex items-start gap-2 min-w-0",
                                isCorrect
                                  ? "bg-status-success/10 border-status-success border-l-4 text-foreground"
                                  : "bg-surface-deep/60 border-border text-muted-foreground"
                              )}
                            >
                              {isCorrect && (
                                <span className="text-status-success font-black shrink-0" aria-hidden="true">✓</span>
                              )}
                              <span className="font-black shrink-0">{opt.label}:</span>
                              <span
                                dir="auto"
                                className="font-sans min-w-0 flex-1 break-words"
                                dangerouslySetInnerHTML={{
                                  __html: DOMPurify.sanitize(renderMath(opt.text))
                                }}
                              />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Explanation Block */}
                  <div className="space-y-2 border-t-2 border-border pt-3 min-w-0">
                    <span className="block font-mono text-[10px] font-bold text-status-success uppercase tracking-[0.14em]">
                      ✓ Explanation:
                    </span>
                    <div className="border-2 border-border border-l-4 border-l-status-success bg-status-success/10 p-3 rounded-sm">
                      <p
                        dir="auto"
                        className="font-sans text-xs sm:text-sm leading-relaxed text-foreground italic text-pretty break-words"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(renderMath(entry.explanation || ""))
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </>
  )
}
