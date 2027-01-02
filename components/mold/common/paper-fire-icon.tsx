"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { getPaperFireStage, getPaperFireStageLabel } from "@/lib/game/paper-fire"

interface PaperFireIconProps {
  stage: number
  className?: string
}

/**
 * Hand-inked layered cut-paper flame silhouettes evolving every 5 streak (stages 0..8).
 * Uses strictly semantic CSS tokens so every print theme renders cleanly.
 */
export function PaperFireIcon({ stage, className }: PaperFireIconProps) {
  const s = Math.min(8, Math.max(0, Math.floor(stage)))
  const stroke = "hsl(var(--frame-border))"
  const gold = "hsl(var(--primary))"
  const ochre = "hsl(var(--status-warning))"
  const vermilion = "hsl(var(--status-danger))"
  const core = "hsl(var(--card))"

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("inline-block shrink-0", s >= 1 && "paper-fire-anim", className)}
    >
      {s === 0 && (
        <>
          <path d="M12 5 L15.5 11.5 L14 18 L10 18 L8.5 11.5 Z" fill={gold} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 10 L13.4 14 L12 16.5 L10.6 14 Z" fill={core} />
        </>
      )}
      {s === 1 && (
        <>
          <path d="M12 3.5 L16.5 10 L17.5 15 L14.5 19.5 L9.5 19.5 L6.5 15 L7.5 10 Z" fill={ochre} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 9 L14.5 13.5 L13.2 17.5 L10.8 17.5 L9.5 13.5 Z" fill={gold} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}
      {s === 2 && (
        <>
          <path d="M12 2.5 L15.5 8.5 L19 7 L18 14.5 L15 20 L9 20 L6 14.5 L5.5 8 L9 9.5 Z" fill={ochre} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 8.5 L15 13.5 L13.8 18 L10.2 18 L9 13.5 Z" fill={gold} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M12 12 L13.2 15 L12 17 L10.8 15 Z" fill={core} />
        </>
      )}
      {s === 3 && (
        <>
          <path d="M12 2 L16 7.5 L20.5 5.5 L19 14.5 L15.5 20.5 L8.5 20.5 L5 14.5 L3.5 6.5 L8 8 Z" fill={vermilion} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 6.5 L16 12.5 L14.5 18.5 L9.5 18.5 L8 12.5 Z" fill={gold} stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M12 11.5 L13.6 15.2 L12 17.5 L10.4 15.2 Z" fill={core} />
        </>
      )}
      {s === 4 && (
        <>
          <path d="M12 1.8 L15.5 6.5 L21 4.5 L19.8 11 L21.5 14 L16 21 L8 21 L2.5 14 L4.2 11 L3 5 L8.5 6.8 Z" fill={vermilion} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 6 L16.2 11.5 L15 18.8 L9 18.8 L7.8 11.5 Z" fill={ochre} stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M12 10.5 L14 14.8 L12 17.8 L10 14.8 Z" fill={gold} />
        </>
      )}
      {s === 5 && (
        <>
          <path d="M12 1.5 L15 6 L19.5 2.5 L18.5 8.5 L22 10.5 L19.5 16 L16 21.2 L8 21.2 L4.5 16 L2 10.5 L5.5 8.5 L4.5 3 L9 6 Z" fill={vermilion} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 5.5 L16.8 11.5 L15.2 19 L8.8 19 L7.2 11.5 Z" fill={gold} stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M12 10 L14.2 14.6 L12 17.6 L9.8 14.6 Z" fill={core} />
        </>
      )}
      {s === 6 && (
        <>
          <path d="M12 1 L15 5.2 L19.5 2 L19 7.8 L22.5 9.8 L20.2 14.5 L22 17 L16 21.8 L8 21.8 L2 17 L3.8 14.5 L1.5 9.8 L5 7.8 L4.5 2 L9 5.2 Z" fill={vermilion} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 4.8 L17.2 10.5 L15.8 19.2 L8.2 19.2 L6.8 10.5 Z" fill={ochre} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M12 9.2 L14.8 14.2 L12 18 L9.2 14.2 Z" fill={gold} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
          <circle cx="12" cy="14.6" r="1.4" fill={core} />
        </>
      )}
      {s === 7 && (
        <>
          <path d="M12 1 L15 5 L20 1.5 L19.4 7.2 L23 9.2 L20.5 14 L22.6 17.5 L17 22 L7 22 L1.4 17.5 L3.5 14 L1 9.2 L4.6 7.2 L4 1.5 L9 5 Z" fill={stroke} />
          <path d="M12 2.4 L14.8 6.4 L18.8 3.6 L18 8.8 L21.2 10.8 L18.8 15.2 L15.8 20.5 L8.2 20.5 L5.2 15.2 L2.8 10.8 L6 8.8 L5.2 3.6 L9.2 6.4 Z" fill={vermilion} />
          <path d="M12 6 L16.8 11.8 L15 18.8 L9 18.8 L7.2 11.8 Z" fill={gold} />
          <path d="M12 10.5 L14.2 14.8 L12 17.5 L9.8 14.8 Z" fill={core} />
        </>
      )}
      {s >= 8 && (
        <>
          <path d="M12 1.2 L15.2 5.4 L20.2 2 L19.4 7.6 L22.8 10.2 L20.4 15 L22 18.2 L16.5 22 L7.5 22 L2 18.2 L3.6 15 L1.2 10.2 L4.6 7.6 L3.8 2 L8.8 5.4 Z" fill={stroke} />
          <path d="M12 3.4 L14.8 7.5 L18.4 5.2 L17.6 10.2 L20.2 12 L18 16.5 L15 20.4 L9 20.4 L6 16.5 L3.8 12 L6.4 10.2 L5.6 5.2 L9.2 7.5 Z" fill={ochre} />
          <path d="M12 7.8 L15.5 13 L14 18.5 L10 18.5 L8.5 13 Z" fill={gold} />
          <path d="M12 11.8 L13.8 15 L12 17.2 L10.2 15 Z" fill={core} />
        </>
      )}
    </svg>
  )
}

interface PaperFireBadgeProps {
  streak: number
  compact?: boolean
  className?: string
}

export function PaperFireBadge({ streak, compact = false, className }: PaperFireBadgeProps) {
  const stage = getPaperFireStage(streak)
  const label = getPaperFireStageLabel(stage)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono font-bold tabular-nums rounded-sm border-2 border-frame bg-card text-foreground shrink-0",
        compact ? "px-1.5 py-0.5 text-xs" : "px-2 py-0.5 text-xs",
        stage >= 3 && "border-status-warning",
        stage >= 6 && "border-status-danger",
        className
      )}
      aria-label={`Paper fire streak ${streak} (${label})`}
      title={`Paper fire: ${label} (×${streak})`}
    >
      <PaperFireIcon stage={stage} className={compact ? "w-4 h-4" : "w-4 h-4"} />
      <span>{streak}</span>
    </span>
  )
}
