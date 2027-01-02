"use client"

import * as React from "react"
import { getPaperFireStage } from "@/lib/game/paper-fire"
import { PaperFireIcon } from "@/components/mold/common/paper-fire-icon"

interface PaperFireSpreadProps {
  streak: number
}

/**
 * Decorative spreading cut-paper flames along the question card perimeter.
 * Grows every 5 streak (stages 1..8) without ever overlapping question copy or options.
 */
export function PaperFireSpread({ streak }: PaperFireSpreadProps) {
  const stage = getPaperFireStage(streak)
  if (stage <= 0) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-sm"
    >
      {/* Top-right spark / corner lick (stage >= 1) */}
      <div className="absolute -top-1 right-2 paper-fire-anim">
        <PaperFireIcon stage={Math.min(stage, 4)} className={stage >= 4 ? "w-8 h-8" : "w-6 h-6"} />
      </div>

      {/* Top-left corner lick (stage >= 2) */}
      {stage >= 2 && (
        <div className="absolute -top-1 left-2 paper-fire-anim">
          <PaperFireIcon stage={Math.min(stage, 4)} className={stage >= 4 ? "w-8 h-8" : "w-6 h-6"} />
        </div>
      )}

      {/* Serrated paper-fire fringe across top edge (stage >= 3) */}
      {stage >= 3 && (
        <svg
          viewBox="0 0 240 16"
          preserveAspectRatio="none"
          className="absolute top-0 inset-x-0 w-full h-3.5 opacity-90 paper-fire-anim"
        >
          <path
            d="M0,0 L12,11 L24,2 L36,13 L48,3 L62,14 L76,2 L92,12 L108,3 L124,15 L140,2 L156,12 L172,3 L188,14 L204,2 L218,12 L230,3 L240,10 L240,0 Z"
            fill={stage >= 6 ? "hsl(var(--status-danger))" : "hsl(var(--status-warning))"}
            opacity={stage >= 6 ? "0.42" : "0.28"}
          />
          <path
            d="M0,0 L18,8 L34,2 L54,9 L72,2 L96,10 L118,2 L144,10 L166,2 L192,9 L212,2 L232,8 L240,0 Z"
            fill="hsl(var(--primary))"
            opacity="0.45"
          />
        </svg>
      )}

      {/* Drifting paper embers (stage >= 4) */}
      {stage >= 4 && (
        <>
          <span className="paper-ember-anim absolute top-6 right-12 w-1.5 h-2 bg-primary border border-frame/40 rounded-[1px]" />
          <span className="paper-ember-anim absolute top-8 left-14 w-1.5 h-1.5 bg-status-warning border border-frame/40 rounded-[1px]" />
          <span className="paper-ember-anim absolute bottom-10 right-6 w-1.5 h-2 bg-status-danger border border-frame/40 rounded-[1px]" />
        </>
      )}

      {/* Side-edge flames (stage >= 5) */}
      {stage >= 5 && (
        <>
          <div className="absolute top-1/3 -left-1.5 w-2.5 h-16 bg-status-warning/35 border-r border-status-danger/40 rounded-sm paper-fire-anim" />
          <div className="absolute top-1/3 -right-1.5 w-2.5 h-16 bg-status-warning/35 border-l border-status-danger/40 rounded-sm paper-fire-anim" />
        </>
      )}

      {/* Bottom corner flames & charred border glow (stage >= 6) */}
      {stage >= 6 && (
        <>
          <div className="absolute -bottom-1 left-2 paper-fire-anim">
            <PaperFireIcon stage={stage} className="w-6 h-6" />
          </div>
          <div className="absolute -bottom-1 right-2 paper-fire-anim">
            <PaperFireIcon stage={stage} className="w-6 h-6" />
          </div>
          <div className="absolute inset-0 border-2 border-status-danger/45 rounded-sm" />
        </>
      )}

      {/* Full perimeter scorched-ash ember frame at 40+ streak (stage === 8) */}
      {stage >= 8 && (
        <div className="absolute inset-0 border-4 border-frame/65 rounded-sm paper-burn-reveal" />
      )}
    </div>
  )
}

interface PaperBurnSecretBannerProps {
  onEquip: () => void
  onDismiss: () => void
}

/**
 * Celebrates hitting a 40-answer paper fire streak and unlocking Calm Charcoal.
 */
export function PaperBurnSecretBanner({ onEquip, onDismiss }: PaperBurnSecretBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-sm z-[70] paper-burn-reveal"
    >
      <div className="ink-frame bg-card border-status-warning rounded-sm p-4 space-y-2.5">
        <div className="flex items-start gap-3">
          <PaperFireIcon stage={8} className="w-9 h-9 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <span className="ink-stamp inline-block bg-foreground text-background text-[10px] px-2 py-0.5 rounded-sm">
              40 STREAK · SECRET UNLOCKED
            </span>
            <p className="font-serif font-bold text-base text-foreground mt-1 leading-tight">
              The parchment burned to Calm Charcoal.
            </p>
            <p className="font-sans text-xs text-muted-foreground mt-0.5 leading-snug">
              You unlocked the secret low-glare burnt-paper theme.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onEquip}
            className="ink-btn-gold flex-1 min-h-[40px] px-3 py-1.5 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer"
          >
            Equip Theme
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="ink-btn bg-surface-deep text-foreground min-h-[40px] px-3 py-1.5 rounded-sm font-mono text-xs font-bold cursor-pointer"
          >
            Keep Current
          </button>
        </div>
      </div>
    </div>
  )
}
