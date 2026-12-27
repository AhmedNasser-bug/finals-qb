"use client"

import type { GameModeId } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

interface ActionHubProps {
  onInitialize: () => void
  selectedMode: GameModeId
  disabled?: boolean
  className?: string
}

export function ActionHub({
  onInitialize,
  selectedMode,
  disabled = false,
  className,
}: ActionHubProps) {
  const modeLabels: Record<GameModeId, string> = {
    speedrun:       "START SPEEDRUN QUIZ",
    blitz:          "START BLITZ QUIZ",
    hardcore:       "START HARDCORE QUIZ",
    survival:       "START SURVIVAL QUIZ",
    practice:       "START PRACTICE QUIZ",
    flashcards:     "START FLASHCARDS",
    "full-revision": "START FULL REVIEW",
  }

  const modeDescriptions: Record<GameModeId, string> = {
    speedrun:       "Answer questions against a ticking clock to test your speed.",
    blitz:          "Quick, rapid-fire daily review with random questions.",
    hardcore:       "High-difficulty questions only to test your skills.",
    survival:       "Outlast the shrinking timer that gets faster every few questions.",
    practice:       "Relaxed and untimed study. Select a topic to focus on.",
    flashcards:     "Flip cards to memorize key definitions and terms.",
    "full-revision": "Go through all questions in their original order, like a real exam.",
  }

  const modeTags: Record<GameModeId, string> = {
    speedrun:       "TIMED // 5 MIN",
    blitz:          "RAPID // 2 MIN",
    hardcore:       "HIGH DIFFICULTY",
    survival:       "PROGRESSIVE PACE",
    practice:       "UNTIMED STUDY",
    flashcards:     "TERMINOLOGY",
    "full-revision": "100% COVERAGE",
  }

  return (
    <div className={cn("w-full flex flex-col gap-2.5", className)}>
      <button
        type="button"
        onClick={onInitialize}
        disabled={disabled}
        aria-disabled={disabled}
        title={disabled ? "Action not available" : `Launch ${selectedMode} session (Press Enter)`}
        aria-label={disabled ? "Action not available" : `Launch ${selectedMode} session`}
        className={cn(
          "relative w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-sm focus-ring min-h-[72px] text-left",
          disabled
            ? "border-2 border-frame/40 bg-card text-muted-foreground opacity-65 cursor-not-allowed"
            : "ink-btn-primary cursor-pointer"
        )}
      >
        <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
          {/* Play/Launch Icon */}
          <div
            className={cn(
              "w-10 h-10 rounded-sm border-2 flex items-center justify-center shrink-0",
              disabled
                ? "border-frame/40 bg-surface-deep text-muted-foreground"
                : "border-frame bg-card text-foreground shadow-ink-sm"
            )}
          >
            <PlayIcon className="w-4 h-4 fill-current" />
          </div>

          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-serif text-base sm:text-lg font-black tracking-tight uppercase leading-tight break-words">
                {modeLabels[selectedMode]}
              </span>
              <span
                className={cn(
                  "ink-stamp text-[10px] px-2 py-0.5 tracking-[0.14em] whitespace-nowrap",
                  disabled
                    ? "border-frame/40 bg-surface-deep text-muted-foreground"
                    : "bg-foreground text-background"
                )}
              >
                {modeTags[selectedMode]}
              </span>
            </div>
            <span
              className={cn(
                "text-xs sm:text-sm font-sans leading-snug font-medium",
                disabled ? "text-muted-foreground" : "text-primary-foreground"
              )}
            >
              {modeDescriptions[selectedMode]}
            </span>
          </div>
        </div>

        {/* Action cue + keyboard shortcut badge */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <kbd
            className={cn(
              "font-mono text-[10px] font-bold px-2 py-1 rounded-sm border-2 tracking-[0.12em] whitespace-nowrap",
              disabled
                ? "border-frame/40 bg-surface-deep text-muted-foreground"
                : "border-frame bg-card text-foreground"
            )}
          >
            ↵ ENTER
          </kbd>
          <span
            className={cn(
              "ink-stamp inline-flex items-center gap-1.5 text-[10px] px-3 py-1.5 tracking-[0.14em] whitespace-nowrap",
              disabled
                ? "border-frame/40 bg-surface-deep text-muted-foreground"
                : "bg-foreground text-background"
            )}
          >
            START QUIZ →
          </span>
        </div>
      </button>
    </div>
  )
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  )
}
