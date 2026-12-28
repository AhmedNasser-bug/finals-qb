import { cn } from "@/lib/utils"

interface InkHingeDividerProps {
  className?: string
  fillClass?: string
  strokeClass?: string
}

/**
 * Torn-paper archival section hinge driven purely by semantic design tokens.
 */
export function InkHingeDivider({
  className,
  fillClass = "fill-surface-deep",
  strokeClass = "stroke-frame",
}: InkHingeDividerProps) {
  return (
    <svg
      className={cn("hinge-divider ink-boil pointer-events-none", className)}
      viewBox="0 0 1440 24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0,14 L150,4 L310,18 L480,6 L660,19 L840,5 L1030,18 L1220,6 L1440,15 L1440,24 L0,24 Z"
        className={fillClass}
      />
      <path
        d="M0,14 L150,4 L310,18 L480,6 L660,19 L840,5 L1030,18 L1220,6 L1440,15"
        fill="none"
        strokeWidth="2.5"
        className={strokeClass}
      />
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
