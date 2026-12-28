"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { decodeSubject, clearShareHash } from "@/lib/subject-sharing"
import type { FullSubjectData } from "@/lib/mold-types"

interface ShareReceiverProps {
  /** The raw Base64url payload extracted from the URL hash. */
  payload: string
  /** Called when the user accepts the import. */
  onAccept: (subject: FullSubjectData) => void
  /** Called when the user declines or closes. */
  onDecline: () => void
}

type DecodeState = "decoding" | "ready" | "error"

export function ShareReceiver({ payload, onAccept, onDecline }: ShareReceiverProps) {
  const [state, setState]     = useState<DecodeState>("decoding")
  const [subject, setSubject] = useState<FullSubjectData | null>(null)
  const [error, setError]     = useState<string | null>(null)

  const overlayRef = useRef<HTMLDivElement>(null)
  // Trap focus inside overlay
  useEffect(() => {
    const el = overlayRef.current
    if (el) el.focus()

    function handleTab(e: KeyboardEvent) {
      if (e.key !== "Tab" || !el) return

      const focusable = el.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === el ||
          !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleTab)
    return () => document.removeEventListener("keydown", handleTab)
  }, [])

  useEffect(() => {
    let cancelled = false

    decodeSubject(payload).then((result) => {
      if (cancelled) return
      if ("error" in result) {
        setState("error")
        setError(result.error)
      } else {
        setState("ready")
        setSubject(result.subject)
      }
    })

    return () => { cancelled = true }
  }, [payload])

  const handleAccept = useCallback(() => {
    if (!subject) return
    clearShareHash()
    onAccept(subject)
  }, [subject, onAccept])

  const handleDecline = useCallback(() => {
    clearShareHash()
    onDecline()
  }, [onDecline])

  // Capture-phase Escape to decline without racing parent listeners
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        handleDecline()
      }
    }
    window.addEventListener("keydown", onKey, { capture: true })
    return () => window.removeEventListener("keydown", onKey, { capture: true })
  }, [handleDecline])

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receiver-title"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto p-4 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none"
    >
      <div className="my-auto mx-auto w-full max-w-md ink-frame tex-surface rounded-sm flex flex-col animate-slide-up">

        {/* Header */}
        <div className="px-5 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm mb-2">
            {"// INCOMING SUBJECT"}
          </span>
          <h2 id="receiver-title" className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight break-words">
            {state === "decoding"
              ? "Decoding shared subject..."
              : state === "error"
              ? "Unable to decode subject"
              : subject?.name ?? "Subject received"}
          </h2>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4">
          {state === "decoding" && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 text-xs font-mono font-bold text-foreground py-2"
            >
              <SpinnerIcon aria-hidden="true" />
              <span>Decompressing and validating data...</span>
            </div>
          )}

          {state === "error" && (
            <>
              <p
                role="status"
                aria-live="polite"
                className="ink-frame-sm bg-card border-l-4 border-l-status-danger text-status-danger px-3 py-2.5 text-xs font-mono font-bold rounded-sm leading-relaxed flex items-start gap-2 break-words"
              >
                <span aria-hidden="true">!</span>
                <span className="min-w-0 flex-1">{error}</span>
              </p>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
                The share link may be corrupted or truncated. Ask the sender to use the file download option instead.
              </p>
              <button
                type="button"
                onClick={handleDecline}
                aria-label="Dismiss error"
                className="ink-btn bg-card text-foreground hover:bg-secondary w-full py-2.5 px-4 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Dismiss
              </button>
            </>
          )}

          {state === "ready" && subject && (
            <>
              {/* Subject preview */}
              <div className="ink-frame-sm bg-surface-deep p-4 rounded-sm flex flex-col gap-3">
                <p className="font-sans text-xs sm:text-sm text-foreground leading-relaxed line-clamp-2 break-words">
                  {subject.config.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <StatPill label="Questions" value={subject.questions.length} />
                  <StatPill label="Flashcards" value={subject.flashcards?.length ?? 0} />
                  <StatPill label="Achievements" value={subject.achievements?.length ?? 0} />
                </div>
              </div>

              <p className="font-sans text-xs text-muted-foreground leading-relaxed">
                This subject will be added to your local library. No data leaves your device.
              </p>

              {/* Actions */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3">
                <button
                  type="button"
                  onClick={handleDecline}
                  title="Decline and dismiss subject"
                  className="ink-btn bg-card text-foreground hover:bg-secondary flex-1 py-2.5 px-4 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={handleAccept}
                  title="Accept and add subject to your local library"
                  className="ink-btn-primary flex-1 py-2.5 px-4 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Add to Library
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-sm border-2 border-border bg-card text-muted-foreground tabular-nums">
      <span>{label}:</span>
      <span className="text-foreground">{value}</span>
    </span>
  )
}

function SpinnerIcon(props: { "aria-hidden"?: boolean | "true" | "false" } = {}) {
  return (
    <svg
      className="w-3.5 h-3.5 animate-spin shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  )
}
