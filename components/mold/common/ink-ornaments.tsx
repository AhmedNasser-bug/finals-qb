import { cn } from "@/lib/utils"

const HINGE_PATHS: Record<0 | 1 | 2, string> = {
  0: "M0,14 L150,4 L310,18 L480,6 L660,19 L840,5 L1030,18 L1220,6 L1440,15",
  1: "M0,12 L180,20 L370,6 L570,19 L770,5 L980,18 L1190,6 L1440,14",
  2: "M0,16 L140,6 L290,20 L450,5 L620,19 L790,5 L970,20 L1160,6 L1330,18 L1440,11",
}

interface InkHingeDividerProps {
  seed?: 0 | 1 | 2
  inline?: boolean
  topFillClass?: string
  fillClass?: string
  strokeClass?: string
  className?: string
}

/**
 * Torn-paper archival section hinge driven purely by semantic design tokens.
 */
export function InkHingeDivider({
  seed = 0,
  inline = false,
  topFillClass,
  fillClass = "fill-surface-deep",
  strokeClass = "stroke-frame",
  className,
}: InkHingeDividerProps) {
  const ridge = HINGE_PATHS[seed]
  return (
    <svg
      className={cn(
        inline ? "hinge-divider-inline" : "hinge-divider",
        "ink-boil pointer-events-none",
        className
      )}
      viewBox="0 0 1440 24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {topFillClass && <rect x="0" y="0" width="1440" height="24" className={topFillClass} />}
      <path d={`${ridge} L1440,24 L0,24 Z`} className={fillClass} />
      <path d={ridge} fill="none" strokeWidth="2.5" strokeLinejoin="round" className={strokeClass} />
    </svg>
  )
}

interface InkHighlightStrokeProps {
  className?: string
}

/**
 * Hand-drawn highlighter brush stroke that animates on mount and boils via .ink-boil-twitch.
 */
export function InkHighlightStroke({ className }: InkHighlightStrokeProps) {
  return (
    <svg
      className={cn("pointer-events-none ink-boil-twitch", className)}
      viewBox="0 0 320 20"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M6 14 C85 5, 210 4, 314 11 C225 17, 110 18, 18 17"
        stroke="hsl(var(--primary))"
        strokeWidth="7"
        strokeLinecap="round"
        className="animate-ink-draw"
      />
    </svg>
  )
}
