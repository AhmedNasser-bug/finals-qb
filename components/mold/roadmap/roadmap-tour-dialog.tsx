"use client"

import React from "react"
import { cn } from "@/lib/utils"
import type { RoadmapNode } from "@/lib/roadmap/roadmap-engine"
import type { RoadmapTourPhase } from "@/components/mold/roadmap/roadmap-world-svg"
import { InkFancyRunnerIllustration } from "@/components/mold/roadmap/roadmap-doodles"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"
import type { GameModeId, SetupConfig } from "@/lib/mold-types"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface RoadmapTourDialogProps {
  tourPhase: Exclude<RoadmapTourPhase, "done">
  activeNode: RoadmapNode
  onChangePhase: (phase: RoadmapTourPhase) => void
  onFinishTour: (skipped: boolean) => void
  onLaunchSession: (mode: GameModeId, config: SetupConfig, roadmapNodeId?: string) => void
}

export function RoadmapTourDialog({
  tourPhase,
  activeNode,
  onChangePhase,
  onFinishTour,
  onLaunchSession,
}: RoadmapTourDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Roadmap quick guide"
      className="fixed bottom-5 left-3 right-3 z-50 flex justify-center pointer-events-none"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="pointer-events-auto ink-frame bg-card rounded-sm p-4 sm:p-5 w-full max-w-lg space-y-3 animate-ink-snap">
        <div className="flex items-start gap-3">
          <div className="w-12 h-16 shrink-0 flex items-center justify-center bg-surface-deep border-2 border-frame rounded-sm p-1">
            <InkFancyRunnerIllustration className="w-full h-full" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
                {tourPhase === "overview"
                  ? "GUIDE · STEP 1 OF 3"
                  : tourPhase === "locate"
                    ? "GUIDE · STEP 2 OF 3"
                    : "GUIDE · STEP 3 OF 3"}
              </span>
              <button
                type="button"
                onClick={() => onFinishTour(true)}
                className={cn(
                  "min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-end font-mono text-xs text-muted-foreground hover:text-foreground underline cursor-pointer",
                  FOCUS_CLASS
                )}
              >
                Skip [Esc]
              </button>
            </div>

            {tourPhase === "overview" && (
              <>
                <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                  Unit 01: Flashcards, Practice, Survival.
                </h3>
                <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                  Every subject opens with a fast 3-step mastery arc: warm up with{" "}
                  <strong>Flashcards</strong>, build accuracy in <strong>Practice</strong>, then
                  prove it in the <strong>Survival Test</strong> boss door. Earn{" "}
                  <strong>Achievements &amp; Secret Unlocks</strong> along the way.
                </p>
              </>
            )}

            {tourPhase === "locate" && (
              <>
                <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                  Read icons &amp; jump into Free Play anytime.
                </h3>
                <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                  Each boiling icon shows intensity before you click. Short on time or want Full
                  Revision? Tap <strong>Modes / Free Play</strong> below anytime for all 7 modes
                  with live time estimates.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-deep border border-frame rounded-sm">
                    <RoadmapIcon id="cram-mug" className="w-5 h-5" />
                    Chill
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-deep border border-frame rounded-sm">
                    <RoadmapIcon id="panic-alarm" className="w-5 h-5" />
                    Timed
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-deep border border-frame rounded-sm">
                    <RoadmapIcon id="ticking-bomb" className="w-5 h-5" />
                    Milestone
                  </span>
                </div>
              </>
            )}

            {tourPhase === "ready" && (
              <>
                <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                  Start here: {activeNode.title}
                </h3>
                <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                  Just{" "}
                  <strong>
                    {activeNode.questionCount}{" "}
                    {activeNode.recommendedMode === "flashcards"
                      ? activeNode.questionCount === 1
                        ? "flashcard"
                        : "flashcards"
                      : activeNode.questionCount === 1
                        ? "question"
                        : "questions"}
                  </strong>{" "}
                  in <strong>{activeNode.estLabel}</strong>. Need another deck later? Use the
                  explicit <strong>← All Subjects</strong> button up top.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-frame/20">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {(["overview", "locate", "ready"] as const).map((step) => (
              <span
                key={step}
                className={cn(
                  "h-2 rounded-sm border border-frame transition-all",
                  tourPhase === step ? "w-6 bg-primary" : "w-2 bg-surface-deep"
                )}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tourPhase === "overview" && (
              <button
                type="button"
                onClick={() => onChangePhase("locate")}
                className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
              >
                Next: Find My Spot →
              </button>
            )}

            {tourPhase === "locate" && (
              <button
                type="button"
                onClick={() => onChangePhase("ready")}
                className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
              >
                Next: See First Level →
              </button>
            )}

            {tourPhase === "ready" && (
              <>
                <button
                  type="button"
                  onClick={() => onFinishTour(false)}
                  className={cn("ink-btn bg-surface-deep text-foreground px-3 py-2 rounded-sm font-mono text-xs font-bold cursor-pointer", FOCUS_CLASS)}
                >
                  Explore Map
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFinishTour(false)
                    onLaunchSession(
                      activeNode.recommendedMode,
                      activeNode.recommendedConfig,
                      activeNode.id
                    )
                  }}
                  className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
                >
                  Start Level 1 →
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
