import React from "react"
import { SketchCard } from "@/components/mold/common/sketch-card"
import { InkLoomisBustIllustration } from "@/components/mold/common/ink-illustrations"

export function NeuralCorePanel() {
  return (
    <div className="lg:col-span-4 flex flex-col gap-6 select-none lg:sticky lg:top-20 h-fit min-w-0">
      <div className="flex items-center gap-2">
        <div
          className="w-2 h-2 bg-status-success border border-frame animate-pulse rounded-full shrink-0"
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-foreground uppercase">
          SYSTEM_NEURAL_CORE
        </span>
      </div>

      {/* Hand-inked Loomis wireframe bust on obsidian cardstock */}
      <SketchCard
        variant="dark"
        surface="obsidian"
        radius="a"
        cornerTicks
        innerClassName="aspect-square p-4 flex flex-col items-center justify-center relative overflow-hidden"
      >
        <InkLoomisBustIllustration className="w-44 h-44 sm:w-48 sm:h-48" />

        {/* TOP RIGHT: SYS_FEED label */}
        <div className="absolute top-3.5 right-3.5 ink-stamp bg-background text-foreground border-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
          SYS_FEED
        </div>

        {/* BOTTOM LEFT: Cortex identifier */}
        <div
          className="absolute bottom-3.5 left-3.5 ink-stamp bg-primary text-primary-foreground border-background px-2.5 py-1 text-[10px] leading-none rounded-sm"
          dir="auto"
        >
          REF_ID: <span dir="rtl">حلتيتة</span>
        </div>
      </SketchCard>

      {/* Neural Uptime and Stats Telemetry Panel */}
      <SketchCard
        variant="sm"
        surface="surface-deep"
        radius="b"
        innerClassName="p-5 space-y-4 font-mono text-[10px] sm:text-xs"
      >
        <div className="flex items-center gap-2 border-b-2 border-frame pb-2.5">
          <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm break-words">
            INTELLIGENCE_LAYER_TELEMETRY
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <span className="text-muted-foreground uppercase">NODE_STATUS</span>
            <span className="font-bold text-status-success inline-flex items-center gap-1.5">
              <span aria-hidden="true">●</span>
              <span>ONLINE</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <span className="text-muted-foreground uppercase">SYNAPSE_LINKS</span>
            <span className="font-bold text-foreground tabular-nums">4,096 ACTIVE</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <span className="text-muted-foreground uppercase">COGNITIVE_EFFICIENCY</span>
            <span className="font-bold text-status-info tabular-nums">99.8%</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <span className="text-muted-foreground uppercase">PROCESSING_CYCLE</span>
            <span className="font-bold text-status-warning tabular-nums">0.12ms / TICK</span>
          </div>
        </div>
      </SketchCard>
    </div>
  )
}
