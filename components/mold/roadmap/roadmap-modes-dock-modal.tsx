"use client"

import React, { useEffect, useRef } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { GAME_MODES, type GameModeId } from "@/lib/mold-types"
import { getOfficialModeIcon } from "@/lib/roadmap/roadmap-icons"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface RoadmapModesDockModalProps {
  onSelectMode: (mode: GameModeId) => void
  onClose: () => void
}

export function RoadmapModesDockModal({ onSelectMode, onClose }: RoadmapModesDockModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modes-dock-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-xl max-h-[85vh] overflow-y-auto p-5 sm:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-frame pb-3">
          <div>
            <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
              POWER-USER DOCK
            </span>
            <h2 id="modes-dock-title" className="font-serif font-bold text-xl text-foreground mt-1">
              All 7 Study Modes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modes dock"
            className={cn("ink-btn bg-surface-deep text-foreground p-1.5 rounded-sm cursor-pointer", FOCUS_CLASS)}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GAME_MODES.map((m) => {
            const iconMeta = getOfficialModeIcon(m.id)
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={cn(
                  "ink-btn bg-card hover:bg-surface-deep p-3 rounded-sm text-left flex items-center gap-3 cursor-pointer",
                  FOCUS_CLASS
                )}
              >
                <div className="w-12 h-12 rounded-sm bg-surface-deep border-2 border-frame flex items-center justify-center shrink-0 p-1">
                  <RoadmapIcon id={iconMeta.id} className="w-10 h-10" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-xs font-bold text-foreground uppercase">
                    {m.label}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {m.tag}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
