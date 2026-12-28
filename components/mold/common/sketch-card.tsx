import React from "react"
import { cn } from "@/lib/utils"

export type SketchCardSurface = "card" | "surface" | "surface-deep" | "obsidian"
export type SketchCardVariant = "default" | "sm" | "dark"
export type SketchCardRadius = "a" | "b" | "c"
export type SketchCardTilt = "none" | "n4" | "p4"

export interface SketchCardProps {
  as?: "div" | "section" | "article" | "header"
  variant?: SketchCardVariant
  surface?: SketchCardSurface
  radius?: SketchCardRadius
  tilt?: SketchCardTilt
  hoverLift?: boolean
  cornerTicks?: boolean
  className?: string
  innerClassName?: string
  children: React.ReactNode
}

const SURFACE_CLASSES: Record<SketchCardSurface, string> = {
  card: "",
  surface: "tex-surface",
  "surface-deep": "sketch-inner-deep tex-surface-deep",
  obsidian: "sketch-inner-dark tex-obsidian",
}

const VARIANT_CLASSES: Record<SketchCardVariant, string> = {
  default: "sketch-card",
  sm: "sketch-card-sm",
  dark: "sketch-card-dark",
}

const RADIUS_CLASSES: Record<SketchCardRadius, string> = {
  a: "r-a",
  b: "r-b",
  c: "r-c",
}

const TILT_CLASSES: Record<SketchCardTilt, string> = {
  none: "",
  n4: "tilt-n4",
  p4: "tilt-p4",
}

/**
 * 3-layer hand-inked sketchbook card:
 * - ::before (z:0) diagonal hatched shadow
 * - .sketch-inner (z:1) 100% opaque surface keeping text, math, and diagrams crisp
 * - ::after (z:2) static scratchy nib border overlay (pointer-events: none)
 */
export function SketchCard({
  as: Tag = "div",
  variant = "default",
  surface = "card",
  radius = "a",
  tilt = "none",
  hoverLift = false,
  cornerTicks = false,
  className,
  innerClassName,
  children,
}: SketchCardProps) {
  return (
    <Tag
      className={cn(
        VARIANT_CLASSES[variant],
        RADIUS_CLASSES[radius],
        TILT_CLASSES[tilt],
        hoverLift && "sketch-hover",
        className
      )}
    >
      {cornerTicks && (
        <>
          <span className="corner-tick" aria-hidden="true" />
          <span className="corner-tick corner-tick-br" aria-hidden="true" />
        </>
      )}
      <div
        className={cn(
          "sketch-inner",
          SURFACE_CLASSES[surface],
          innerClassName
        )}
      >
        {children}
      </div>
    </Tag>
  )
}
