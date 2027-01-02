"use client"

import React from "react"
import { cn } from "@/lib/utils"
import type { RoadmapNode } from "@/lib/roadmap/roadmap-engine"
import type { RoadmapTourPhase } from "@/components/mold/roadmap/roadmap-world-svg"
import { RoadmapTourSpotlight } from "@/components/mold/roadmap/roadmap-tour-spotlight"
import { InkFancyRunnerIllustration } from "@/components/mold/roadmap/roadmap-doodles"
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
    <>
      <RoadmapTourSpotlight tourPhase={tourPhase} />
      <div
        role="dialog"
        aria-modal="false"
        aria-label="Roadmap quick guide"
        className={cn(
          "fixed left-3 right-3 z-50 flex justify-center pointer-events-none",
          tourPhase === "locate" ? "bottom-24 sm:bottom-20" : "bottom-5"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-auto ink-frame bg-card rounded-sm p-4 sm:p-5 w-full max-w-lg space-y-3 animate-ink-snap">
          <div className="flex items-start gap-3">
            <div className="w-12 h-16 shrink-0 flex items-center justify-center bg-surface-deep border-2 border-frame rounded-sm p-1">
              <InkFancyRunnerIllustration className="w-full h-full" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="ink-stamp bg-accent text-accent-foreground text-[10px] px-2 py-0.5">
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
                    Every subject opens with a short 3-step arc: warm up with{" "}
                    <strong>Flashcards</strong>, lock in concepts with <strong>Practice</strong>,
                    then clear the <strong>Survival Test</strong> milestone. Follow the treasure
                    trail between concepts!
                  </p>
                </>
              )}

              {tourPhase === "locate" && (
                <>
                  <h3 className="font-serif font-bold text-lg text-foreground leading-snug">
                    Train on anything you want, anytime.
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                    Never feel locked to the map! Tap <strong>Train / Custom Train</strong>{" "}
                    highlighted below to drill any topic, pick a 5–30 min timer, flip flashcards,
                    or run a Full Revision on demand.
                  </p>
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
                    in <strong>{activeNode.estLabel}</strong>. Need another deck later? Use{" "}
                    <strong>← All Subjects</strong> up top.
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
                    tourPhase === step ? "w-6 bg-accent" : "w-2 bg-surface-deep"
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
                  Next: Custom Train →
                </button>
              )}

              {tourPhase === "locate" && (
                <button
                  type="button"
                  onClick={() => onChangePhase("ready")}
                  className={cn("ink-btn-gold px-4 py-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer", FOCUS_CLASS)}
                >
                  Next: Start Point →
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
    </>
  )
}
