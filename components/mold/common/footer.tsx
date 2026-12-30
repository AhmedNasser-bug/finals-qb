"use client"

import { cn } from "@/lib/utils"
import { InkLoomisBustIllustration } from "@/components/mold/common/ink-illustrations"

interface FooterProps {
  rightText?: string
  className?: string
}

export function Footer({ rightText = "OFFLINE FIRST", className }: FooterProps) {
  return (
    <footer
      role="contentinfo"
      className={cn(
        "tex-surface-deep flex flex-wrap items-center justify-between gap-3 border-t-2 border-frame px-4 py-3 sm:px-6",
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <InkLoomisBustIllustration
          className="w-9 h-11 sm:w-10 sm:h-12 shrink-0"
          boil="boil"
        />
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs min-w-0 break-words">
          FINALIST — STUDY SYSTEM
        </span>
      </div>
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] tabular-nums text-muted-foreground sm:text-xs shrink-0">
        {rightText}
      </span>
    </footer>
  )
}
