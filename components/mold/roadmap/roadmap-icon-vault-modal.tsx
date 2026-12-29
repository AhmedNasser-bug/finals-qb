"use client"

import React, { useState, useEffect, useRef } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  MOOD_BADGE_META,
  ROADMAP_ICON_STORE,
  type RoadmapIconId,
  type RoadmapNodeMood,
} from "@/lib/roadmap/roadmap-icons"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

type VaultFilter = "all" | RoadmapNodeMood

const FILTER_OPTIONS: ReadonlyArray<{ id: VaultFilter; label: string }> = [
  { id: "all", label: "All (16)" },
  { id: "chill", label: "Chill (7)" },
  { id: "timed", label: "Timed (4)" },
  { id: "aggressive", label: "Hard (4)" },
  { id: "final", label: "Final (1)" },
]

interface RoadmapIconVaultModalProps {
  targetNodeTitle: string
  currentIconId?: RoadmapIconId
  onPick: (iconId: RoadmapIconId) => void
  onClose: () => void
}

export function RoadmapIconVaultModal({
  targetNodeTitle,
  currentIconId,
  onPick,
  onClose,
}: RoadmapIconVaultModalProps) {
  const [filter, setFilter] = useState<VaultFilter>("all")
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const icons =
    filter === "all"
      ? ROADMAP_ICON_STORE
      : ROADMAP_ICON_STORE.filter((ic) => ic.mood === filter)

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-modal-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-2xl max-h-[85vh] overflow-y-auto overflow-x-hidden p-5 sm:p-7 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-frame pb-3">
          <div className="min-w-0">
            <span className="ink-stamp inline-block whitespace-nowrap bg-foreground text-background text-[10px] px-2 py-0.5">
              SCRATCHY ICON STORE · 16 SVGS
            </span>
            <h2 id="vault-modal-title" className="font-serif font-bold text-xl text-foreground mt-1.5">
              Pick an icon for {targetNodeTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close icon store"
            className={cn("ink-btn bg-surface-deep text-foreground p-1.5 rounded-sm cursor-pointer", FOCUS_CLASS)}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "px-2.5 py-1 rounded-sm font-mono text-xs font-bold border-2 cursor-pointer transition-colors",
                  active
                    ? "bg-primary text-primary-foreground border-frame"
                    : "bg-surface-deep text-foreground border-frame/40 hover:border-frame",
                  FOCUS_CLASS
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {icons.map((ic) => {
            const meta = MOOD_BADGE_META[ic.mood]
            const isEquipped = currentIconId === ic.id
            return (
              <button
                key={ic.id}
                type="button"
                onClick={() => onPick(ic.id)}
                className={cn(
                  "ink-btn p-3 rounded-sm flex flex-col items-center text-center gap-1.5 cursor-pointer",
                  isEquipped ? "bg-primary/20" : "bg-card hover:bg-surface-deep",
                  FOCUS_CLASS
                )}
              >
                <div className="w-14 h-14 bg-surface-deep border-2 border-frame rounded-sm flex items-center justify-center p-1">
                  <RoadmapIcon id={ic.id} className="w-12 h-12" />
                </div>
                <span className="font-mono text-xs font-bold text-foreground leading-tight">
                  {ic.name}
                </span>
                <span className="font-mono text-[11px] italic text-muted-foreground">
                  &ldquo;{ic.quip}&rdquo;
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5">
                  <span className={cn("ink-stamp text-[10px] px-1.5 py-0.5", meta.badgeClass)}>
                    {meta.label}
                  </span>
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-frame text-foreground rounded-sm">
                    {ic.source === "mode" ? "MODE" : "DOODLE"}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
