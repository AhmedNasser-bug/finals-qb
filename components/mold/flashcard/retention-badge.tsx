import React from "react"
import { cn } from "@/lib/utils"
import { CardRetentionState } from "@/lib/telemetry/telemetry-types"

interface RetentionBadgeProps {
  urgency: CardRetentionState["urgencyLevel"]
  retrievability?: number
  className?: string
}

export function RetentionBadge({
  urgency,
  retrievability,
  className = "",
}: RetentionBadgeProps) {
  let badgeStyles = "border-frame/50 text-muted-foreground bg-card"
  let symbol = "·"
  let label = "NEW ITEM"

  switch (urgency) {
    case "MASTERED":
      badgeStyles = "border-status-success text-status-success bg-card"
      symbol = "✓"
      label = retrievability !== undefined ? `${Math.round(retrievability * 100)}% RETENTION` : "MASTERED"
      break
    case "APPROACHING_DECAY":
      badgeStyles = "border-status-warning text-status-warning bg-card"
      symbol = "▲"
      label = retrievability !== undefined ? `${Math.round(retrievability * 100)}% DECAYING` : "EXPIRING SOON"
      break
    case "DUE":
      badgeStyles = "border-frame text-primary-foreground bg-primary"
      symbol = "!"
      label = "REVIEW DUE"
      break
    case "CRITICAL_LAPSED":
      badgeStyles = "border-frame text-status-danger-foreground bg-status-danger"
      symbol = "✕"
      label = "CRITICAL / LAPSED"
      break
    case "NEW":
    default:
      badgeStyles = "border-frame/50 text-muted-foreground bg-card"
      symbol = "·"
      label = "NEW ITEM"
      break
  }

  return (
    <span
      className={cn(
        "ink-stamp inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded-sm whitespace-nowrap tabular-nums",
        badgeStyles,
        className
      )}
    >
      <span aria-hidden="true">{symbol}</span>
      <span>{label}</span>
    </span>
  )
}
