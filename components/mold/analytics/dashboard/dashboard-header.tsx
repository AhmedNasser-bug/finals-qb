"use client"

import Link from "next/link"
import { ArrowLeft, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { FOCUS_CLASS } from "./types"

interface DashboardHeaderProps {
  isAuditing: boolean
  onRunLiveAudit: () => void
}

export function DashboardHeader({ isAuditing, onRunLiveAudit }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 tex-surface-deep border-b-2 border-frame px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <Link
            href="/"
            className={cn(
              "ink-btn bg-card text-foreground hover:bg-secondary p-2 inline-flex items-center justify-center shrink-0",
              FOCUS_CLASS
            )}
            title="Return to Mastery Protocol home"
            aria-label="Return to home"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5 tracking-[0.14em] whitespace-nowrap">
                LIVE OBSERVABILITY
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                MOLD V2 // 100% FUNCTIONAL RUM
              </span>
            </div>
            <h1 className="font-serif font-bold text-lg sm:text-xl lg:text-2xl leading-tight tracking-tight text-foreground mt-0.5 break-words">
              Microsoft Clarity &amp; Lighthouse Collective Analytics
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRunLiveAudit}
            disabled={isAuditing}
            aria-busy={isAuditing}
            className={cn(
              "ink-btn-primary inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.12em] px-3 py-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap",
              FOCUS_CLASS
            )}
          >
            <RefreshCw
              className={cn("w-3.5 h-3.5 shrink-0", isAuditing && "motion-safe:animate-spin")}
              aria-hidden="true"
            />
            {isAuditing ? "PROBING DOM..." : "RE-RUN LIVE AUDIT"}
          </button>
          <Link
            href="/"
            className={cn(
              "ink-btn bg-card text-foreground hover:bg-secondary inline-flex items-center text-[11px] font-mono font-bold uppercase tracking-[0.12em] px-3 py-1.5 whitespace-nowrap",
              FOCUS_CLASS
            )}
          >
            EXIT
          </Link>
        </div>
      </div>
    </header>
  )
}
