"use client"

import React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { MOOD_BADGE_META } from "@/lib/roadmap/roadmap-icons"
import type { RoadmapNode } from "@/lib/roadmap/roadmap-engine"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"
import { formatLabel, type GameModeId, type SetupConfig } from "@/lib/mold-types"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface RoadmapNodeBubbleProps {
  node: RoadmapNode
  isIntroCallout?: boolean
  anchorSide?: "left" | "right" | null
  beakOffsetY?: number
  onStart: (mode: GameModeId, config: SetupConfig, nodeId: string) => void
  onOpenVault: (nodeId: string) => void
  onClose: () => void
}

export function RoadmapNodeBubble({
  node,
  isIntroCallout = false,
  anchorSide = null,
  beakOffsetY,
  onStart,
  onOpenVault,
  onClose,
}: RoadmapNodeBubbleProps) {
  const meta = MOOD_BADGE_META[node.mood]
  const sourceBadge = node.icon.source === "mode" ? "MODE" : "DOODLE"
  const isFlashcards = node.recommendedMode === "flashcards"
  const qUnit = isFlashcards
    ? node.questionCount === 1
      ? "CARD"
      : "CARDS"
    : node.questionCount === 1
      ? "Q"
      : "QS"
  const popoutAnimation =
    anchorSide === "right"
      ? "animate-ink-popout-right"
      : anchorSide === "left"
        ? "animate-ink-popout-left"
        : "animate-ink-snap"

  return (
    <div
      role="region"
      aria-label={`Next step: ${node.title}`}
      className={cn(
        "relative ink-frame bg-card/95 backdrop-blur-sm rounded-sm p-4 w-full max-w-sm space-y-3",
        popoutAnimation
      )}
      onClick={(e) => e.stopPropagation()}
    >
      {(anchorSide === "right" || anchorSide === "left") && (
        <svg
          aria-hidden="true"
          width="14"
          height="20"
          viewBox="0 0 14 20"
          className={cn(
            "pointer-events-none absolute z-10",
            anchorSide === "right" ? "-left-[13px]" : "-right-[13px]"
          )}
          style={{ top: (beakOffsetY ?? 64) - 10 }}
        >
          {anchorSide === "right" ? (
            <>
              <path d="M 14 1.5 L 12.5 1.5 L 2 10 L 12.5 18.5 L 14 18.5 Z" fill="hsl(var(--card))" />
              <path
                d="M 12.5 1.5 L 2 10 L 12.5 18.5"
                fill="none"
                stroke="hsl(var(--frame-border))"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <path d="M 0 1.5 L 1.5 1.5 L 12 10 L 1.5 18.5 L 0 18.5 Z" fill="hsl(var(--card))" />
              <path
                d="M 1.5 1.5 L 12 10 L 1.5 18.5"
                fill="none"
                stroke="hsl(var(--frame-border))"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
      )}
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-sm bg-surface-deep border-2 border-frame flex items-center justify-center shrink-0 p-1">
          <RoadmapIcon id={node.icon.id} className="w-12 h-12" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={cn("ink-stamp text-[10px] px-1.5 py-0.5 whitespace-nowrap", meta.badgeClass)}>
                {meta.label}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase text-muted-foreground whitespace-nowrap">
                {node.isFinal
                  ? "FINAL EXAM"
                  : node.isBoss
                    ? "CATEGORY MILESTONE"
                    : isFlashcards
                      ? `${node.questionCount} ${qUnit} · WARM-UP`
                      : `${node.questionCount} ${qUnit} · SUB-TOPIC`}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close step directive"
              className={cn(
                "min-w-[44px] min-h-[44px] sm:min-w-[28px] sm:min-h-[28px] inline-flex items-center justify-center p-1 rounded-sm text-muted-foreground hover:text-foreground cursor-pointer",
                FOCUS_CLASS
              )}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <h3 className="font-serif font-bold text-lg leading-tight text-foreground mt-1 break-words">
            {node.title}
          </h3>
          <p className="text-xs font-sans text-muted-foreground mt-0.5">
            {isIntroCallout ? node.avatarCallout : node.actionReason}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-surface-deep border border-dashed border-frame/50 rounded-sm text-xs font-mono">
        <span className="italic text-muted-foreground truncate">
          &ldquo;{node.icon.quip}&rdquo;
        </span>
        <span className="text-[10px] font-bold text-foreground shrink-0">
          {sourceBadge}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onStart(node.recommendedMode, node.recommendedConfig, node.id)}
        className={cn(
          "ink-btn-gold w-full min-h-[44px] py-2.5 px-4 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm cursor-pointer",
          FOCUS_CLASS
        )}
      >
        Start · {formatLabel(node.recommendedMode)} ({node.estLabel}) →
      </button>

      <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] font-bold">
        {isFlashcards ? (
          <button
            type="button"
            onClick={() =>
              onStart(
                "practice",
                {
                  ...node.recommendedConfig,
                  questionIds: undefined,
                  timeLimitEnabled: false,
                  hintsEnabled: true,
                },
                node.id
              )
            }
            className={cn(
              "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[34px] py-1.5 px-2 rounded-sm cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Practice
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onStart(
                "flashcards",
                { ...node.recommendedConfig, timeLimitEnabled: false, hintsEnabled: true },
                node.id
              )
            }
            className={cn(
              "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[34px] py-1.5 px-2 rounded-sm cursor-pointer",
              FOCUS_CLASS
            )}
          >
            Cards
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            onStart(
              "blitz",
              { ...node.recommendedConfig, timeLimitEnabled: true, hintsEnabled: false },
              node.id
            )
          }
          className={cn(
            "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[34px] py-1.5 px-2 rounded-sm cursor-pointer",
            FOCUS_CLASS
          )}
        >
          Timed
        </button>
        <button
          type="button"
          onClick={() => onOpenVault(node.id)}
          className={cn(
            "ink-btn bg-card text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[34px] py-1.5 px-2 rounded-sm cursor-pointer",
            FOCUS_CLASS
          )}
        >
          Swap Icon
        </button>
      </div>
    </div>
  )
}
