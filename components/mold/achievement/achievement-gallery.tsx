"use client"

import { useMemo, useState, useRef, useEffect } from "react"
import { useAchievements } from "@/lib/achievement-engine"
import type { Achievement } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

export function AchievementGallery({ onClose }: { onClose: () => void }) {
  const { achievements, reset } = useAchievements()

  const overlayRef = useRef<HTMLDivElement>(null)

  // Capture-phase Escape dismissal prevents parent bubble listeners from racing
  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", handleEscape, { capture: true })
    return () => window.removeEventListener("keydown", handleEscape, { capture: true })
  }, [onClose])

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
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleTab)
    return () => document.removeEventListener("keydown", handleTab)
  }, [])

  const { unlocked, locked } = useMemo(() => {
    const u: Achievement[] = []
    const l: Achievement[] = []
    for (let i = 0; i < achievements.length; i++) {
      if (achievements[i].unlockedAt !== null) {
        u.push(achievements[i])
      } else {
        l.push(achievements[i])
      }
    }
    return { unlocked: u, locked: l }
  }, [achievements])

  const [confirmReset, setConfirmReset] = useState(false)

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    reset()
    setConfirmReset(false)
  }

  const progressPct = achievements.length > 0 ? (unlocked.length / achievements.length) * 100 : 0

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-40 flex flex-col overflow-y-auto p-4 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none"
    >
      <div className="my-auto mx-auto w-full max-w-lg ink-frame tex-surface rounded-sm flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <span className="ink-stamp inline-block w-fit bg-foreground text-background px-2 py-0.5 text-[10px] leading-none">
              {"// ACHIEVEMENT LOG"}
            </span>
            <h2
              id="gallery-title"
              className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight break-words"
            >
              Achievement Log
            </h2>
            <p className="text-xs font-mono tabular-nums text-muted-foreground">
              {unlocked.length} / {achievements.length} unlocked
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            aria-label="Close achievement gallery"
            title="Close achievement gallery (Esc)"
          >
            <XIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ESC</span>
          </button>
        </div>

        {/* Progress bar */}
        <div
          className="h-2.5 bg-surface-deep border-b-2 border-frame shrink-0"
          role="meter"
          aria-label="Achievement unlock progress"
          aria-valuemin={0}
          aria-valuemax={achievements.length}
          aria-valuenow={unlocked.length}
        >
          <div
            className={cn(
              "h-full bg-primary transition-all duration-500",
              unlocked.length > 0 && unlocked.length < achievements.length && "border-r-2 border-frame"
            )}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 flex flex-col gap-4 min-h-0">
          {achievements.length === 0 ? (
            <p
              role="status"
              aria-live="polite"
              className="font-mono text-xs text-muted-foreground text-center py-6"
            >
              No achievements configured for this subject.
            </p>
          ) : (
            <>
              {unlocked.length > 0 && (
                <Section label="Unlocked" count={unlocked.length}>
                  {unlocked.map((a) => (
                    <AchievementRow key={a.id} achievement={a} />
                  ))}
                </Section>
              )}
              {locked.length > 0 && (
                <Section label="Locked" count={locked.length}>
                  {locked.map((a) => (
                    <AchievementRow key={a.id} achievement={a} locked />
                  ))}
                </Section>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t-2 border-frame bg-surface-deep flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-muted-foreground">
            LOCAL DATA CACHE
          </span>
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.1em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                aria-label="Cancel achievement reset"
                title="Cancel achievement reset"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleResetClick}
                className="ink-btn bg-status-danger text-status-danger-foreground px-2.5 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.1em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                aria-label="Confirm reset of all achievements"
                title="Confirm reset of all achievements"
              >
                CONFIRM RESET ALL?
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleResetClick}
              title="Reset all achievements progress"
              aria-label="Reset all achievements"
              className="ink-btn bg-card text-foreground hover:bg-status-danger hover:text-status-danger-foreground px-2.5 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.1em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              RESET ALL
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Section({
  label,
  count,
  children,
}: {
  label: string
  count: number
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[10px] font-mono font-bold tabular-nums text-foreground tracking-[0.16em] uppercase border-b border-border pb-1">
        {label} ({count})
      </p>
      {children}
    </div>
  )
}

function AchievementRow({
  achievement,
  locked = false,
}: {
  achievement: Achievement
  locked?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-start sm:items-center gap-3 p-3 rounded-sm transition-colors",
        locked
          ? "border-2 border-border bg-surface-deep"
          : "ink-frame-sm bg-card"
      )}
    >
      <div
        className={cn(
          "shrink-0 w-9 h-9 rounded-sm border-2 flex items-center justify-center",
          locked
            ? "border-border bg-card text-muted-foreground"
            : "border-frame bg-primary text-primary-foreground ink-boil"
        )}
      >
        {locked ? (
          <LockIcon className="w-4 h-4" />
        ) : (
          <TrophyIcon className="w-4 h-4" />
        )}
      </div>
      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <p
          dir="auto"
          className={cn(
            "font-sans text-sm leading-tight break-words",
            locked ? "font-semibold text-foreground" : "font-bold text-foreground"
          )}
        >
          {achievement.title}
        </p>
        <p dir="auto" className="font-sans text-xs text-muted-foreground leading-snug break-words">
          {achievement.description}
        </p>
      </div>
      {!locked && achievement.unlockedAt ? (
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="ink-stamp px-1.5 py-0.5 text-[10px] bg-status-success text-status-success-foreground leading-none">
            ✓ DONE
          </span>
          <span className="text-[10px] font-mono tabular-nums text-muted-foreground">
            {new Date(achievement.unlockedAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
            })}
          </span>
        </div>
      ) : (
        <span className="ink-stamp px-1.5 py-0.5 text-[10px] bg-card text-muted-foreground border-border leading-none shrink-0">
          LOCKED
        </span>
      )}
    </div>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  )
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}
