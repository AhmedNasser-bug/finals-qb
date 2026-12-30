import React from "react"
import { cn } from "@/lib/utils"

export interface InkIllustrationProps {
  className?: string
  boil?: "twitch" | "boil" | "none"
}

function boilClass(boil: InkIllustrationProps["boil"]) {
  if (boil === "none") return ""
  return boil === "boil" ? "ink-boil" : "ink-boil-twitch"
}

/**
 * 3-color archival stopwatch (Speedrun mode).
 */
export function InkStopwatchIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="26" y="6" width="12" height="6" fill="hsl(var(--card))" />
      <line x1="32" y1="12" x2="32" y2="16" />
      <line x1="47" y1="15" x2="52" y2="19" />
      <circle cx="32" cy="36" r="21" fill="hsl(var(--card))" />
      <circle
        cx="32"
        cy="36"
        r="15.5"
        stroke="hsl(var(--primary))"
        strokeWidth="2.4"
        strokeDasharray="3.5 3"
      />
      <line x1="32" y1="36" x2="32" y2="23" />
      <line x1="32" y1="36" x2="42" y2="30" stroke="hsl(var(--primary))" strokeWidth="3" />
      <circle cx="32" cy="36" r="2.2" fill="hsl(var(--frame-border))" stroke="none" />
    </svg>
  )
}

/**
 * 3-color high-voltage spark (Blitz mode).
 */
export function InkBlitzSparkIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M12 22 C16 12, 27 8, 38 10"
        stroke="hsl(var(--primary))"
        strokeWidth="2.4"
        strokeDasharray="4 3.5"
      />
      <path
        d="M36 8 L14 35 H31 L27 56 L50 28 H33 Z"
        fill="hsl(var(--primary))"
      />
      <path
        d="M52 42 C48 51, 39 55, 29 55"
        stroke="hsl(var(--frame-border))"
        strokeWidth="2.2"
        strokeDasharray="3 3"
        opacity="0.7"
      />
    </svg>
  )
}

/**
 * 3-color engraved flame (Hardcore mode).
 */
export function InkHardcoreFlameIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M33 8 C37 19, 49 24, 49 38 C49 49, 41 56, 32 56 C22 56, 15 48, 15 37 C15 29, 20 23, 24 19 C24 25, 27 27, 29 26 C26 19, 29 13, 33 8 Z"
        fill="hsl(var(--card))"
      />
      <path
        d="M32 28 C37 33, 41 37, 41 43 C41 48, 37 52, 32 52 C27 52, 23 48, 23 42 C23 37, 27 33, 32 28 Z"
        fill="hsl(var(--primary))"
        strokeWidth="2.2"
      />
      <line x1="16" y1="14" x2="19" y2="18" stroke="hsl(var(--primary))" strokeWidth="2.6" />
      <line x1="48" y1="12" x2="45" y2="16" stroke="hsl(var(--frame-border))" strokeWidth="2.4" />
    </svg>
  )
}

/**
 * 3-color archival shield emblem (Survival mode).
 */
export function InkSurvivalShieldIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M32 7 L51 14 V31 C51 44, 42 52, 32 57 C22 52, 13 44, 13 31 V14 Z"
        fill="hsl(var(--card))"
      />
      <path
        d="M32 14 L44 18.5 V30.5 C44 39.5, 38.5 46, 32 49.5"
        stroke="hsl(var(--frame-border))"
        strokeWidth="1.8"
        strokeDasharray="3 3"
        opacity="0.65"
      />
      <path
        d="M32 25 C28 19, 21 22, 22 29 C23 35, 32 41, 32 41 C32 41, 41 35, 42 29 C43 22, 36 19, 32 25 Z"
        fill="hsl(var(--primary))"
        strokeWidth="2.2"
      />
    </svg>
  )
}

/**
 * 3-color scantron bubbles + angled pencil (Practice mode).
 */
export function InkScantronPencilIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="15" cy="40" r="6.5" fill="hsl(var(--card))" />
      <circle cx="31" cy="40" r="6.5" fill="hsl(var(--primary))" />
      <path
        d="M27 24 L31 28 L38 18"
        stroke="hsl(var(--primary))"
        strokeWidth="3.2"
      />
      <path
        d="M40 46 L55 24 L60 28 L45 50 L39 51 Z"
        fill="hsl(var(--card))"
      />
      <line x1="51" y1="30" x2="56" y2="34" strokeWidth="2" />
    </svg>
  )
}

/**
 * 3-color local decks folder & stacked index cards (Flashcards / HeaderWell).
 */
export function InkLocalDecksIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 72 56"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M10 18 H29 L34 24 H62 V49 H10 Z"
        fill="hsl(var(--surface-deep))"
      />
      <rect x="18" y="9" width="36" height="25" fill="hsl(var(--card))" />
      <rect x="23" y="15" width="18" height="5" fill="hsl(var(--primary))" stroke="none" />
      <line x1="23" y1="24" x2="46" y2="24" strokeWidth="2" opacity="0.65" />
      <path d="M8 29 H64 L60 49 H12 Z" fill="hsl(var(--card))" />
    </svg>
  )
}

/**
 * 3-color open revision binder + bookmark ribbon (Full Revision mode).
 */
export function InkRevisionBinderIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 14 H28 C30 14, 32 16, 32 19 V51 C32 48, 30 46, 28 46 H8 Z" fill="hsl(var(--card))" />
      <path d="M56 14 H36 C34 14, 32 16, 32 19 V51 C32 48, 34 46, 36 46 H56 Z" fill="hsl(var(--card))" />
      <path d="M44 14 V31 L48 27 L52 31 V14 Z" fill="hsl(var(--primary))" strokeWidth="2.1" />
      <line x1="14" y1="23" x2="26" y2="23" strokeWidth="2.2" />
      <line x1="14" y1="30" x2="26" y2="30" strokeWidth="2.2" />
      <line x1="14" y1="37" x2="23" y2="37" strokeWidth="2.2" />
      <line x1="38" y1="37" x2="50" y2="37" strokeWidth="2.2" />
    </svg>
  )
}

/**
 * 3-color 2x2 archival share tile frame (ShareModal — represents share link & JSON deck).
 */
export function InkShareTilesIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="11" y="9" width="42" height="46" fill="hsl(var(--card))" />
      <rect x="18" y="16" width="28" height="26" fill="hsl(var(--foreground))" stroke="none" />
      <rect x="21" y="19" width="9" height="9" fill="hsl(var(--card))" stroke="none" />
      <rect x="34" y="19" width="9" height="9" fill="hsl(var(--primary))" stroke="none" />
      <rect x="21" y="30" width="9" height="9" fill="hsl(var(--primary))" stroke="none" />
      <rect x="34" y="30" width="9" height="9" fill="hsl(var(--card))" stroke="none" />
      <line x1="18" y1="48" x2="46" y2="48" strokeWidth="2.2" opacity="0.7" />
    </svg>
  )
}

/**
 * Classical Loomis wireframe bust colophon emblem (Footer).
 */
export function InkLoomisBustIllustration({
  className,
  boil = "twitch",
  inverted = false,
}: InkIllustrationProps & { inverted?: boolean }) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="26 8 108 144"
      fill="none"
      stroke={inverted ? "hsl(var(--background))" : "hsl(var(--foreground))"}
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="80" cy="48" rx="26" ry="34" />
      <line x1="80" y1="14" x2="80" y2="82" strokeDasharray="5 5" opacity="0.68" />
      <path d="M55 44 Q80 35 105 44" strokeDasharray="5 5" opacity="0.68" />
      <line x1="60" y1="58" x2="100" y2="58" strokeDasharray="3 4" opacity="0.45" />
      <path d="M68 80 L62 106 L34 120 L34 146 L126 146 L126 120 L98 106 L92 80" />
      <path
        d="M74 114 L46 130 M86 114 L114 130"
        stroke="hsl(var(--primary))"
        strokeWidth="3.8"
      />
      <circle cx="80" cy="112" r="3.4" fill="hsl(var(--primary))" stroke="none" />
    </svg>
  )
}

/**
 * 3-color archival trophy medal (AchievementsPanel & ResultsScreen).
 */
export function InkTrophyMedalIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 14 H44 V28 C44 37, 39 42, 32 42 C25 42, 20 37, 20 28 Z" fill="hsl(var(--primary))" />
      <path d="M20 18 H12 C12 27, 15 31, 20 31" fill="none" />
      <path d="M44 18 H52 C52 27, 49 31, 44 31" fill="none" />
      <line x1="32" y1="42" x2="32" y2="51" />
      <rect x="21" y="51" width="22" height="6" fill="hsl(var(--card))" />
      <circle cx="32" cy="26" r="4.5" fill="hsl(var(--card))" strokeWidth="2" />
    </svg>
  )
}
