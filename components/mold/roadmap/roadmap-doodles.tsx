import React from "react"
import { cn } from "@/lib/utils"
import type { InkIllustrationProps } from "@/components/mold/common/ink-illustrations"

function boilClass(boil: InkIllustrationProps["boil"]) {
  if (boil === "none") return ""
  return boil === "boil" ? "ink-boil" : "ink-boil-twitch"
}

export function InkCramMugIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <path d="M22 19 C19 15, 25 12, 22 8" stroke="hsl(var(--muted-foreground))" strokeWidth="2.2" />
      <path d="M31 18 C28 13, 35 11, 31 6" stroke="hsl(var(--primary))" strokeWidth="2.6" />
      <path d="M40 19 C37 15, 43 12, 40 9" stroke="hsl(var(--muted-foreground))" strokeWidth="2.2" />
      <path d="M44 30 C54 28, 56 44, 44 44" strokeWidth="3" />
      <path d="M14 25 L46 25 L43 51 C42 54, 18 54, 17 51 Z" fill="hsl(var(--card))" />
      <path d="M15.8 36 L44.3 36 L43.4 43 L16.6 43 Z" fill="hsl(var(--primary))" strokeWidth="2.1" />
      <ellipse cx="30" cy="25" rx="16" ry="3.5" fill="hsl(var(--surface-deep))" />
      <line x1="11" y1="54" x2="49" y2="54" strokeWidth="2.4" />
    </svg>
  )
}

export function InkPaperPlaneIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <path
        d="M7 49 C15 44, 12 34, 21 37 C27 39, 17 48, 26 48"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="2.2"
        strokeDasharray="3.5 3.5"
      />
      <path d="M14 26 L56 12 L42 46 L31 35 Z" fill="hsl(var(--card))" />
      <path d="M31 35 L56 12 L25 32 Z" fill="hsl(var(--primary))" strokeWidth="2.1" />
      <path d="M31 35 L31 46 L38 41" fill="hsl(var(--surface-deep))" strokeWidth="2.2" />
    </svg>
  )
}

export function InkStudyDuckIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <path d="M12 52 Q21 48 30 52 T52 52" stroke="hsl(var(--muted-foreground))" strokeWidth="2.2" />
      <path
        d="M14 36 C12 29, 19 28, 23 30 C24 20, 32 14, 41 15 C48 16, 51 22, 50 28 C53 29, 55 34, 52 38 C51 45, 42 48, 30 48 C19 48, 12 43, 14 36 Z"
        fill="hsl(var(--card))"
      />
      <path d="M49 23 L59 25 L50 29 Z" fill="hsl(var(--primary))" strokeWidth="2.2" />
      <path d="M22 36 C25 42, 37 42, 41 35" fill="hsl(var(--surface-deep))" strokeWidth="2.2" />
      <circle cx="42" cy="22" r="4" fill="hsl(var(--card))" strokeWidth="2.1" />
      <line x1="34" y1="22" x2="38" y2="22" strokeWidth="2" />
      <circle cx="42.5" cy="22" r="1.4" fill="hsl(var(--frame-border))" stroke="none" />
    </svg>
  )
}

export function InkChillSnailIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <line
        x1="10"
        y1="50"
        x2="54"
        y2="50"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="2.2"
        strokeDasharray="4 3"
      />
      <path
        d="M12 48 C12 43, 21 43, 28 43 L45 43 C48 43, 50 37, 48 30 C46 25, 43 27, 43 32 C43 37, 39 38, 36 38 L12 38 Z"
        fill="hsl(var(--card))"
      />
      <line x1="47" y1="28" x2="53" y2="17" strokeWidth="2.3" />
      <circle cx="53.5" cy="15.5" r="2.7" fill="hsl(var(--card))" strokeWidth="2" />
      <line x1="43" y1="27" x2="43" y2="16" strokeWidth="2.3" />
      <circle cx="43" cy="14.5" r="2.7" fill="hsl(var(--card))" strokeWidth="2" />
      <circle cx="26" cy="31" r="13.5" fill="hsl(var(--primary))" />
      <path
        d="M26 31 C26 27, 31 27, 31 31 C31 36, 21 37, 20 30 C19 22, 31 19, 36 25"
        strokeWidth="2.3"
      />
    </svg>
  )
}

export function InkPanicAlarmIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <path d="M9 17 L13 22 M6 26 L12 28" stroke="hsl(var(--status-danger))" strokeWidth="2.6" />
      <path d="M55 17 L51 22 M58 26 L52 28" stroke="hsl(var(--status-danger))" strokeWidth="2.6" />
      <g transform="rotate(-6 32 34)">
        <path d="M14 21 A8 8 0 0 1 26 14 Z" fill="hsl(var(--primary))" />
        <path d="M38 14 A8 8 0 0 1 50 21 Z" fill="hsl(var(--primary))" />
        <line x1="32" y1="11" x2="32" y2="17" strokeWidth="2.6" />
        <line x1="27" y1="11" x2="37" y2="11" strokeWidth="3" />
        <line x1="20" y1="50" x2="15" y2="56" strokeWidth="3" />
        <line x1="44" y1="50" x2="49" y2="56" strokeWidth="3" />
        <circle cx="32" cy="35" r="18" fill="hsl(var(--card))" />
        <line x1="32" y1="35" x2="32" y2="23" strokeWidth="2.8" />
        <line x1="32" y1="35" x2="42" y2="39" stroke="hsl(var(--status-danger))" strokeWidth="2.8" />
        <circle cx="32" cy="35" r="2.3" fill="hsl(var(--frame-border))" stroke="none" />
      </g>
    </svg>
  )
}

export function InkRocketPencilIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="0 0 64 64"
      fill="none"
      stroke="hsl(var(--frame-border))"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform="rotate(42 32 32)">
        <path d="M26 45 L32 60 L38 45 L35 50 L32 45 L29 50 Z" fill="hsl(var(--primary))" strokeWidth="2.2" />
        <path d="M25 32 L15 43 L25 41 Z" fill="hsl(var(--surface-deep))" />
        <path d="M39 32 L49 43 L39 41 Z" fill="hsl(var(--surface-deep))" />
        <rect x="25" y="18" width="14" height="25" fill="hsl(var(--primary))" />
        <rect x="25" y="39" width="14" height="5" fill="hsl(var(--card))" />
        <path d="M25 18 L32 5 L39 18 Z" fill="hsl(var(--card))" />
        <path d="M29.5 9.5 L32 5 L34.5 9.5 Z" fill="hsl(var(--frame-border))" stroke="none" />
        <circle cx="32" cy="27" r="3.4" fill="hsl(var(--card))" strokeWidth="2" />
      </g>
    </svg>
  )
}

export function InkTickingBombIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <path d="M36 22 C40 12, 48 13, 50 18" strokeWidth="2.8" />
      <path
        d="M51 9 L53 15 L59 14 L55 19 L59 24 L53 22 L50 28 L49 22 L43 21 L49 18 Z"
        fill="hsl(var(--primary))"
        stroke="hsl(var(--frame-border))"
        strokeWidth="1.8"
      />
      <rect x="24" y="19" width="12" height="7" rx="1.5" fill="hsl(var(--surface-deep))" />
      <circle cx="29" cy="40" r="17" fill="hsl(var(--frame-border))" />
      <path d="M18 33 C19 28, 24 27, 27 28" stroke="hsl(var(--card))" strokeWidth="2.3" opacity="0.7" />
      <path d="M21 39 L26 42 M37 39 L32 42" stroke="hsl(var(--status-danger))" strokeWidth="2.8" />
      <circle cx="23.5" cy="44" r="1.8" fill="hsl(var(--card))" stroke="none" />
      <circle cx="34.5" cy="44" r="1.8" fill="hsl(var(--card))" stroke="none" />
    </svg>
  )
}

export function InkBossSkullIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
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
      <path
        d="M20 20 L18 8 L26 14 L32 5 L38 14 L46 8 L44 20 Z"
        fill="hsl(var(--primary))"
        strokeWidth="2.4"
      />
      <path
        d="M15 35 C15 22, 23 19, 32 19 C41 19, 49 22, 49 35 C49 42, 44 45, 42 47 L42 55 L22 55 L22 47 C20 45, 15 42, 15 35 Z"
        fill="hsl(var(--card))"
      />
      <path d="M20 31 L27 38 M27 31 L20 38" stroke="hsl(var(--status-danger))" strokeWidth="2.9" />
      <path d="M37 31 L44 38 M44 31 L37 38" stroke="hsl(var(--status-danger))" strokeWidth="2.9" />
      <path d="M32 41 L29 45 L35 45 Z" fill="hsl(var(--frame-border))" stroke="none" />
      <line x1="27" y1="49" x2="27" y2="55" strokeWidth="2.2" />
      <line x1="32" y1="49" x2="32" y2="55" strokeWidth="2.2" />
      <line x1="37" y1="49" x2="37" y2="55" strokeWidth="2.2" />
    </svg>
  )
}

/**
 * Fancy Pants Adventure-inspired spiky-haired stick runner mascot
 * wearing signature baggy primary-accent pants (strictly semantic theme tokens).
 */
export function InkFancyRunnerIllustration({ className, boil = "twitch" }: InkIllustrationProps) {
  return (
    <svg
      className={cn(boilClass(boil), className)}
      viewBox="-8 -86 58 106"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="22" cy="14" rx="14" ry="3.2" fill="hsl(var(--frame-border))" opacity="0.22" />
      <path
        d="M18 -14 L10 -1 L4 11 M25 -14 L32 -2 L39 7"
        stroke="hsl(var(--frame-border))"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 -28 Q22 -31 31 -28 L36 -11 Q28 -6 22 -13 Q15 -6 7 -11 Z"
        fill="hsl(var(--primary))"
        stroke="hsl(var(--frame-border))"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M21 -28 L23 -45 M22 -41 L8 -33 M22 -41 L37 -49"
        stroke="hsl(var(--frame-border))"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="24"
        cy="-54"
        r="9.5"
        fill="hsl(var(--card))"
        stroke="hsl(var(--frame-border))"
        strokeWidth="2.8"
      />
      <path
        d="M15 -56 L3 -63 L14 -62 L7 -74 L20 -66 L19 -79 L27 -65 L34 -71 L32 -59 C27 -63, 19 -62, 15 -56 Z"
        fill="hsl(var(--frame-border))"
        stroke="hsl(var(--frame-border))"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="-54" r="1.5" fill="hsl(var(--frame-border))" />
      <circle cx="31" cy="-54.5" r="1.3" fill="hsl(var(--frame-border))" />
    </svg>
  )
}
