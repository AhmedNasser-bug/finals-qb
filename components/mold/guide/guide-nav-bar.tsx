"use client"

import Link from "next/link"
import { ArrowLeft, Github, Layers } from "lucide-react"
import { cn } from "@/lib/utils"
import { GUIDE_FOCUS_CLASS } from "./sections/shared"

interface GuideNavBarProps {
  returnHref: string
  returnLabel: string
  displaySourceName: string | null
}

export function GuideNavBar({
  returnHref,
  returnLabel,
  displaySourceName,
}: GuideNavBarProps) {
  return (
    <header className="sticky top-0 z-50 tex-surface-deep border-b-2 border-frame px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Return to Console */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <Link
          href={returnHref}
          title={returnLabel}
          aria-label={returnLabel}
          className={cn(
            "ink-btn-primary inline-flex items-center gap-2 px-3 py-1.5 min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-0 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm max-w-[230px] sm:max-w-none",
            GUIDE_FOCUS_CLASS
          )}
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{returnLabel}</span>
        </Link>

        <div className="hidden sm:flex items-center gap-2 border-l-2 border-frame/30 pl-4 min-w-0">
          <span
            className="w-2 h-2 rounded-full bg-primary border border-frame shrink-0"
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-bold text-foreground tracking-[0.16em] uppercase whitespace-nowrap">
            FINALIST // USER GUIDE
          </span>
          <span className="ink-stamp bg-card text-foreground px-1.5 py-0.5 text-[10px] shrink-0">
            LOCAL-FIRST
          </span>
        </div>
      </div>

      {/* Right: Active Subject Badge & Shortcuts */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {displaySourceName && (
          <span
            className="hidden md:inline-flex items-center gap-1.5 ink-stamp text-[10px] text-status-success border-status-success bg-card px-2.5 py-1"
            title={`Originating Context: ${displaySourceName}`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full bg-status-success shrink-0"
              aria-hidden="true"
            />
            <span className="truncate max-w-[160px]">{displaySourceName}</span>
          </span>
        )}

        <Link
          href="/subjects"
          title="Switch or import another academic subject"
          aria-label="Switch or import subject"
          className={cn(
            "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:min-h-[32px] ink-btn bg-card hover:bg-secondary text-foreground text-[10px] font-mono font-bold uppercase tracking-[0.12em] rounded-sm",
            GUIDE_FOCUS_CLASS
          )}
        >
          <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>SUBJECTS</span>
        </Link>

        <a
          href="https://github.com/AhmedNasser-bug/finals-qb"
          target="_blank"
          rel="noopener noreferrer"
          title="Open GitHub Repository"
          aria-label="Open GitHub Repository"
          className={cn(
            "inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-2 ink-btn bg-card hover:bg-secondary text-foreground rounded-sm shrink-0",
            GUIDE_FOCUS_CLASS
          )}
        >
          <Github className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}
