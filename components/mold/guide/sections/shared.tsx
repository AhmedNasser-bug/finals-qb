"use client"

import React from "react"
import { cn } from "@/lib/utils"
import type { SectionId } from "@/lib/guide/guide-constants"

export interface SectionProps {
  register: (id: SectionId) => (el: HTMLElement | null) => void
  highlightText?: string
}

export const GUIDE_FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const TORN_EDGE_PATH =
  "M0,14 L120,4 L260,18 L410,6 L570,19 L740,5 L910,17 L1080,6 L1260,18 L1440,8"

export function HingeDivider({
  variant = "section",
  className,
}: {
  variant?: "hero" | "section"
  className?: string
}) {
  if (variant === "hero") {
    return (
      <svg
        className={cn("hinge-divider pointer-events-none select-none", className)}
        viewBox="0 0 1440 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={`${TORN_EDGE_PATH} L1440,24 L0,24 Z`}
          fill="hsl(var(--background))"
        />
        <path
          d={TORN_EDGE_PATH}
          fill="none"
          stroke="hsl(var(--frame-border))"
          strokeWidth="2.5"
        />
      </svg>
    )
  }

  return (
    <svg
      className={cn("hinge-divider mt-0 pointer-events-none select-none", className)}
      viewBox="0 0 1440 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={`${TORN_EDGE_PATH} L1440,14 L1260,24 L1080,12 L910,23 L740,11 L570,24 L410,12 L260,24 L120,10 L0,20 Z`}
        fill="hsl(var(--surface-deep))"
      />
      <path
        d={TORN_EDGE_PATH}
        fill="none"
        stroke="hsl(var(--frame-border))"
        strokeWidth="1.75"
      />
    </svg>
  )
}

export function SectionHeader({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      <span className="ink-stamp inline-flex items-center bg-foreground text-background px-2.5 py-0.5 text-[10px] shrink-0 tabular-nums">
        SECTION {num}
      </span>
      <span className="font-mono text-xs font-bold text-foreground tracking-[0.18em] uppercase break-words min-w-0">
        {title}
      </span>
      <div
        className="hidden sm:block flex-1 h-[2px] bg-frame/25 min-w-[2rem]"
        aria-hidden="true"
      />
    </div>
  )
}
