"use client"

import { cn } from "@/lib/utils"

interface FooterProps {
  rightText?: string
  className?: string
}

export function Footer({ rightText = "OFFLINE FIRST", className }: FooterProps) {
  return (
    <footer
      role="contentinfo"
      className={cn(
        "tex-surface-deep flex flex-wrap items-center justify-between gap-2 border-t-2 border-frame px-4 py-3 sm:px-6",
        className
      )}
    >
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs">
        FINALIST — STUDY SYSTEM
      </span>
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] tabular-nums text-muted-foreground sm:text-xs">
        {rightText}
      </span>
    </footer>
  )
}
