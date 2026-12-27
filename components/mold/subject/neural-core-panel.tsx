import React from "react"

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

      {/* Decorative Brain/Cortex Image Card */}
      <div className="aspect-square ink-frame tex-surface-deep p-2.5 relative group rounded-sm select-none">
        <div className="w-full h-full overflow-hidden border-2 border-frame bg-card rounded-sm">
          <img
            alt=""
            role="presentation"
            aria-hidden="true"
            className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhXfd0BDWa6914O52t-6kHaB-iWXeSbkhlPio2Rtnl0JuAXsT60dN-YcowvASlkY8LY-uix1yLSB1kHqi1cUoxaHZloZMJF4vieq1bHrMfVySIWJaziKL_eo6q-iCdfqQJ-KTZVAgvDOmENMEeh-45IvE95U-YvUj0j6AUiLfIXieCQkdS3VSWQv4G75KySxVy8vpJWxoIe3BMbV16qwJMa1Zts8Rb_QdZoNeXrrzWAA7A1JMxVXIZ3_6uFokFise-DQ8c6V82m6Fl"
          />
        </div>

        {/* TOP RIGHT: SYS_FEED label */}
        <div className="absolute top-4 right-4 ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
          SYS_FEED
        </div>

        {/* BOTTOM LEFT: Cortex identifier */}
        <div
          className="absolute bottom-4 left-4 ink-stamp bg-primary text-primary-foreground px-2.5 py-1 text-[10px] leading-none rounded-sm"
          dir="auto"
        >
          REF_ID: <span dir="rtl">حلتيتة</span>
        </div>
      </div>

      {/* Neural Uptime and Stats Telemetry Panel */}
      <div className="ink-frame-sm tex-surface-deep p-5 rounded-sm space-y-4 font-mono text-[10px] sm:text-xs">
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
      </div>
    </div>
  )
}
