"use client"

import { useMemo, useState, useRef, useEffect } from "react"
import { Lock, Sparkles, Trophy, X } from "lucide-react"
import { useAchievements } from "@/lib/achievement-engine"
import type { Achievement } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
const BTN_SIZE = "min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px]"

export function AchievementGallery({ onClose }: { onClose: () => void }) {
  const { achievements, reset } = useAchievements()
  const overlayRef = useRef<HTMLDivElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.preventDefault()
      e.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener("keydown", handleEscape, { capture: true })
    return () => window.removeEventListener("keydown", handleEscape, { capture: true })
  }, [onClose])

  useEffect(() => {
    const el = overlayRef.current
    if (el) el.focus()

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !el) return
      const focusable = el.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el || !el.contains(document.activeElement))) {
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

  const { unlocked, locked, secretLocked } = useMemo(() => {
    const u: Achievement[] = []
    const l: Achievement[] = []
    const s: Achievement[] = []
    for (const a of achievements) {
      if (a.unlockedAt !== null) u.push(a)
      else if (a.secret) s.push(a)
      else l.push(a)
    }
    return { unlocked: u, locked: l, secretLocked: s }
  }, [achievements])

  const handleResetClick = () => {
    if (!confirmReset) return setConfirmReset(true)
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
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto p-4 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none"
    >
      <div className="my-auto mx-auto w-full max-w-lg ink-frame tex-surface rounded-sm flex flex-col max-h-[90vh]">
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <span className="ink-stamp inline-block w-fit bg-foreground text-background px-2 py-0.5 text-[10px] leading-none">
              ACHIEVEMENT LOG
            </span>
            <h2 id="gallery-title" className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight break-words">
              Achievement Log
            </h2>
            <p className="text-xs font-mono tabular-nums text-muted-foreground">
              {unlocked.length} / {achievements.length} unlocked
              {secretLocked.length > 0 ? ` · ${secretLocked.length} hidden` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn("ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer", BTN_SIZE, FOCUS_CLASS)}
            aria-label="Close achievement gallery"
            title="Close achievement gallery (Esc)"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">ESC</span>
          </button>
        </div>

        <div
          className="h-2.5 bg-surface-deep border-b-2 border-frame shrink-0"
          role="meter"
          aria-label="Achievement unlock progress"
          aria-valuemin={0}
          aria-valuemax={achievements.length}
          aria-valuenow={unlocked.length}
        >
          <div
            className={cn("h-full bg-primary transition-all duration-500", unlocked.length > 0 && unlocked.length < achievements.length && "border-r-2 border-frame")}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 flex flex-col gap-4 min-h-0">
          {achievements.length === 0 ? (
            <p role="status" aria-live="polite" className="font-mono text-xs text-muted-foreground text-center py-6">
              No achievements configured for this subject.
            </p>
          ) : (
            <>
              {unlocked.length > 0 && (
                <Section label="Unlocked" count={unlocked.length}>
                  {unlocked.map((a) => <AchievementRow key={a.id} achievement={a} />)}
                </Section>
              )}
              {locked.length > 0 && (
                <Section label="Locked" count={locked.length}>
                  {locked.map((a) => <AchievementRow key={a.id} achievement={a} locked />)}
                </Section>
              )}
              {secretLocked.length > 0 && (
                <Section label="Secret Challenges" count={secretLocked.length}>
                  {secretLocked.map((a) => <AchievementRow key={a.id} achievement={a} locked secretHidden />)}
                </Section>
              )}
            </>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 border-t-2 border-frame bg-surface-deep flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Saved on this device
          </span>
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className={cn("ink-btn bg-card text-foreground hover:bg-secondary px-3 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.1em] cursor-pointer", BTN_SIZE, FOCUS_CLASS)}
                aria-label="Cancel achievement reset"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetClick}
                className={cn("ink-btn bg-status-danger text-status-danger-foreground px-3 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.1em] cursor-pointer", BTN_SIZE, FOCUS_CLASS)}
                aria-label="Confirm reset of all achievements"
              >
                Confirm Reset
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleResetClick}
              title="Reset all achievements progress"
              aria-label="Reset all achievements"
              className={cn("ink-btn bg-card text-foreground hover:bg-status-danger hover:text-status-danger-foreground px-3 py-1 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.1em] cursor-pointer", BTN_SIZE, FOCUS_CLASS)}
            >
              Reset All
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Section({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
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
  secretHidden = false,
}: {
  achievement: Achievement
  locked?: boolean
  secretHidden?: boolean
}) {
  const isSecretUnlocked = !locked && Boolean(achievement.secret)
  const displayTitle = secretHidden ? "??? · Secret Achievement" : achievement.title
  const displayDescription = secretHidden
    ? achievement.teaser || "Discover a hidden study milestone to reveal this trophy."
    : achievement.description

  return (
    <div
      className={cn(
        "flex items-start sm:items-center gap-3 p-3 rounded-sm transition-colors",
        locked
          ? secretHidden
            ? "border-2 border-dashed border-status-warning bg-surface-deep"
            : "border-2 border-border bg-surface-deep"
          : "ink-frame-sm bg-card"
      )}
    >
      <div
        className={cn(
          "shrink-0 w-9 h-9 rounded-sm border-2 flex items-center justify-center",
          locked
            ? secretHidden
              ? "border-status-warning bg-card text-status-warning"
              : "border-border bg-card text-muted-foreground"
            : isSecretUnlocked
              ? "border-frame bg-status-warning text-status-warning-foreground ink-boil"
              : "border-frame bg-primary text-primary-foreground ink-boil"
        )}
      >
        {secretHidden || isSecretUnlocked ? (
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        ) : locked ? (
          <Lock className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Trophy className="w-4 h-4" aria-hidden="true" />
        )}
      </div>
      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <p dir="auto" className={cn("font-sans text-sm leading-tight break-words text-foreground", locked ? "font-semibold" : "font-bold")}>
          {displayTitle}
        </p>
        <p dir="auto" className={cn("font-sans text-xs text-muted-foreground leading-snug break-words", secretHidden && "italic")}>
          {displayDescription}
        </p>
      </div>
      {!locked && achievement.unlockedAt ? (
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className={cn("ink-stamp px-1.5 py-0.5 text-[10px] leading-none", isSecretUnlocked ? "bg-status-warning text-status-warning-foreground" : "bg-status-success text-status-success-foreground")}>
            {isSecretUnlocked ? "★ SECRET" : "✓ DONE"}
          </span>
          <span className="text-[10px] font-mono tabular-nums text-muted-foreground">
            {new Date(achievement.unlockedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
          </span>
        </div>
      ) : (
        <span className={cn("ink-stamp px-1.5 py-0.5 text-[10px] bg-card leading-none shrink-0", secretHidden ? "text-status-warning border-status-warning" : "text-muted-foreground border-border")}>
          {secretHidden ? "HIDDEN" : "LOCKED"}
        </span>
      )}
    </div>
  )
}
