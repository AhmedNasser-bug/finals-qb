"use client"

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { Sparkles, Trophy, X } from "lucide-react"
import type { Achievement } from "@/lib/mold-types"
import { getNextSecretTeaser, useAchievements } from "@/lib/achievement-engine"
import { playCorrectChime, playShieldEarned } from "@/lib/audio/sound-engine"
import { cn } from "@/lib/utils"

interface ToastItem {
  id: string
  achievement: Achievement
}

const TOAST_DURATION_MS = 5200

export function useAchievementToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const showUnlocks = useCallback((unlocked: Achievement[]) => {
    if (unlocked.length === 0) return
    const now = Date.now()
    const items = unlocked.map((a, idx) => ({
      id: `${a.id}-${now}-${idx}`,
      achievement: a,
    }))
    setToasts((prev) => [...prev, ...items])
  }, [])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { toasts, showUnlocks, dismiss }
}

/**
 * Root-level toast host subscribed to AchievementProvider so unlocks survive
 * GameRunner and FlashcardSession unmounts.
 */
export function GlobalAchievementToasts() {
  const { toasts, dismissToast, achievements } = useAchievements()
  const nextSecretTeaser = useMemo(() => getNextSecretTeaser(achievements), [achievements])
  return (
    <AchievementToastContainer
      toasts={toasts}
      onDismiss={dismissToast}
      nextSecretTeaser={nextSecretTeaser}
    />
  )
}

interface AchievementToastContainerProps {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
  nextSecretTeaser?: string | null
}

export function AchievementToastContainer({
  toasts,
  onDismiss,
  nextSecretTeaser = null,
}: AchievementToastContainerProps) {
  if (toasts.length === 0) return null
  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-[70] flex flex-col gap-3 items-center sm:items-end pointer-events-none"
      role="region"
      aria-label="Achievement notifications"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <AchievementToastItem
          key={t.id}
          item={t}
          onDismiss={onDismiss}
          duration={TOAST_DURATION_MS}
          nextSecretTeaser={nextSecretTeaser}
        />
      ))}
    </div>
  )
}

function AchievementToastItem({
  item,
  onDismiss,
  duration,
  nextSecretTeaser,
}: {
  item: ToastItem
  onDismiss: (id: string) => void
  duration: number
  nextSecretTeaser: string | null
}) {
  const [visible, setVisible] = useState(false)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isSecret = Boolean(item.achievement.secret)

  useEffect(() => {
    if (isSecret) {
      playShieldEarned()
    } else {
      playCorrectChime()
    }
    const enterTimer = setTimeout(() => setVisible(true), 10)
    const exitTimer = setTimeout(() => {
      setVisible(false)
      dismissTimerRef.current = setTimeout(() => onDismiss(item.id), 300)
    }, duration)
    return () => {
      clearTimeout(enterTimer)
      clearTimeout(exitTimer)
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current)
        dismissTimerRef.current = null
      }
    }
  }, [item.id, duration, isSecret, onDismiss])

  function handleDismiss() {
    setVisible(false)
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    dismissTimerRef.current = setTimeout(() => onDismiss(item.id), 300)
  }

  return (
    <div
      className={cn(
        "ink-frame-inverted tex-surface-inverted bg-foreground text-background border-2 rounded-sm",
        isSecret ? "border-status-warning" : "border-primary",
        "flex flex-col gap-2 px-4 py-3 max-w-sm w-full pointer-events-auto animate-ink-snap",
        "transition-all duration-300",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      )}
      role="status"
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "shrink-0 w-9 h-9 rounded-sm border-2 border-background flex items-center justify-center ink-boil animate-stamp-slam",
            isSecret
              ? "bg-status-warning text-status-warning-foreground"
              : "bg-primary text-primary-foreground"
          )}
        >
          {isSecret ? (
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Trophy className="w-4 h-4" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            {isSecret ? (
              <span className="ink-stamp bg-status-warning text-status-warning-foreground px-1.5 py-0.5 text-[10px] leading-none">
                Secret Unlocked
              </span>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                <p className="text-[10px] font-mono font-bold text-background tracking-[0.14em] uppercase leading-none">
                  Achievement Unlocked
                </p>
              </>
            )}
          </div>
          <p className="font-serif text-sm font-bold text-background leading-tight truncate">
            {item.achievement.title}
          </p>
          <p className="font-sans text-xs text-background/90 leading-snug line-clamp-2">
            {item.achievement.description}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          title="Dismiss notification"
          className="shrink-0 min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-[28px] flex items-center justify-center rounded-sm border border-background/50 text-background hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      {nextSecretTeaser && (
        <p className="font-mono text-[10px] text-background/85 leading-snug line-clamp-1 pt-1.5 border-t border-background/25">
          Next secret: {nextSecretTeaser}
        </p>
      )}
    </div>
  )
}
