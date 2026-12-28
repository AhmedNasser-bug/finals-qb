"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Achievement } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

interface ToastItem {
  id: string
  achievement: Achievement
}

const TOAST_DURATION_MS = 4500

export function useAchievementToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const showUnlocks = useCallback((unlocked: Achievement[]) => {
    if (unlocked.length === 0) return
    const items = unlocked.map((a) => ({
      id: `${a.id}-${Date.now()}`,
      achievement: a,
    }))
    setToasts((prev) => [...prev, ...items])
  }, [])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { toasts, showUnlocks, dismiss }
}

interface AchievementToastContainerProps {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}

export function AchievementToastContainer({ toasts, onDismiss }: AchievementToastContainerProps) {
  if (toasts.length === 0) return null
  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-50 flex flex-col gap-3 items-center sm:items-end pointer-events-none"
      role="region"
      aria-label="Achievement notifications"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <AchievementToastItem key={t.id} item={t} onDismiss={onDismiss} duration={TOAST_DURATION_MS} />
      ))}
    </div>
  )
}

function AchievementToastItem({
  item,
  onDismiss,
  duration,
}: {
  item: ToastItem
  onDismiss: (id: string) => void
  duration: number
}) {
  const [visible, setVisible] = useState(false)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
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
  }, [item.id, duration, onDismiss])

  function handleDismiss() {
    setVisible(false)
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    dismissTimerRef.current = setTimeout(() => onDismiss(item.id), 300)
  }

  return (
    <div
      className={cn(
        "ink-frame-inverted tex-surface-inverted bg-foreground text-background border-2 border-primary rounded-sm",
        "flex items-center gap-3 px-4 py-3 max-w-xs w-full pointer-events-auto animate-ink-snap",
        "transition-all duration-300",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      )}
      role="status"
    >
      <div className="shrink-0 w-9 h-9 rounded-sm border-2 border-background bg-primary text-primary-foreground flex items-center justify-center ink-boil animate-stamp-slam">
        <TrophyIcon className="w-4 h-4" />
      </div>
      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
          <p className="text-[10px] font-mono font-bold text-background tracking-[0.14em] uppercase leading-none">
            Achievement Unlocked
          </p>
        </div>
        <p className="font-serif text-sm font-bold text-background leading-tight truncate">
          {item.achievement.title}
        </p>
        <p className="font-sans text-xs text-background leading-snug line-clamp-1">
          {item.achievement.description}
        </p>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        title="Dismiss notification"
        className="shrink-0 p-1 rounded-sm border border-background/50 text-background hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
        aria-label="Dismiss notification"
      >
        <XSmallIcon className="w-3.5 h-3.5" />
      </button>
    </div>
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

const XSmallIcon = ({ className }: { className?: string }) => {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}
