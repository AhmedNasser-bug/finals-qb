"use client"

import React, { useEffect, useState } from "react"
import type { RoadmapTourPhase } from "@/components/mold/roadmap/roadmap-world-svg"

interface SpotlightRect {
  top: number
  left: number
  width: number
  height: number
}

function selectorForPhase(phase: Exclude<RoadmapTourPhase, "done">): string {
  if (phase === "overview") return '[data-tour-target="unit-01"]'
  if (phase === "locate") return '[data-tour-target="train-btn"]'
  return '[data-roadmap-active="true"]'
}

function padForPhase(phase: Exclude<RoadmapTourPhase, "done">): number {
  if (phase === "overview") return 10
  if (phase === "locate") return 8
  return 16
}

/**
 * Shadows the entire viewport while leaving a crisp cutout spotlight around
 * the active onboarding target so users immediately know where to look.
 */
export function RoadmapTourSpotlight({
  tourPhase,
}: {
  tourPhase: Exclude<RoadmapTourPhase, "done">
}) {
  const [rect, setRect] = useState<SpotlightRect | null>(null)

  useEffect(() => {
    const measure = () => {
      const target = document.querySelector(selectorForPhase(tourPhase))
      if (!target) {
        setRect(null)
        return
      }
      const r = target.getBoundingClientRect()
      const pad = padForPhase(tourPhase)
      const clampedTop = Math.max(4, r.top - pad)
      const clampedLeft = Math.max(4, r.left - pad)
      const maxWidth = Math.max(40, window.innerWidth - clampedLeft - 4)
      const maxHeight = Math.max(40, window.innerHeight - clampedTop - 4)
      setRect({
        top: clampedTop,
        left: clampedLeft,
        width: Math.min(r.width + pad * 2, maxWidth),
        height: Math.min(r.height + pad * 2, maxHeight),
      })
    }

    measure()
    const t1 = window.setTimeout(measure, 180)
    const t2 = window.setTimeout(measure, 420)
    const t3 = window.setTimeout(measure, 750)
    window.addEventListener("scroll", measure, { passive: true, capture: true })
    window.addEventListener("resize", measure, { passive: true })

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.removeEventListener("scroll", measure, true)
      window.removeEventListener("resize", measure)
    }
  }, [tourPhase])

  if (!rect) {
    return (
      <div
        aria-hidden="true"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed inset-0 z-40 bg-foreground/60 pointer-events-auto"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-40 pointer-events-auto"
    >
      {/* Cutout spotlight ring; outer overlay intercepts stray clicks onto dimmed roadmap nodes */}
      <div
        className="fixed rounded-sm border-2 border-primary transition-all duration-300 pointer-events-none"
        style={{
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          boxShadow: "0 0 0 9999px hsl(var(--foreground) / 0.62)",
        }}
      />
    </div>
  )
}
