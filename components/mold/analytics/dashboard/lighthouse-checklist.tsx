"use client"

import { ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import type { AuditItem } from "@/lib/analytics/lighthouse-service"
import { getAuditStatusMeta } from "./helpers"

interface LighthouseChecklistProps {
  audits: AuditItem[]
}

export function LighthouseChecklist({ audits }: LighthouseChecklistProps) {
  return (
    <div className="ink-frame bg-card rounded-sm min-w-0">
      <div className="p-4 border-b-2 border-frame tex-surface-deep">
        <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
          Live DOM &amp; Codebase Verification Checklist
        </h2>
      </div>
      <div className="divide-y divide-border">
        {audits.map((item) => {
          const auditMeta = getAuditStatusMeta(item.status)
          return (
            <div
              key={item.id}
              className="p-3.5 flex items-start gap-3 hover:bg-secondary transition-colors"
            >
              <auditMeta.Icon
                className={cn("w-4 h-4 shrink-0 mt-0.5", auditMeta.iconClass)}
                aria-hidden="true"
              />
              <div className="space-y-1 flex-1 min-w-0 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-foreground break-words">
                    {item.title}
                  </span>
                  <span className="ink-stamp bg-surface-deep text-foreground text-[10px] px-1.5 py-0.5 whitespace-nowrap">
                    {item.category}
                  </span>
                  <span
                    className={cn(
                      "ink-stamp text-[10px] px-1.5 py-0.5 whitespace-nowrap",
                      auditMeta.savingsClass
                    )}
                  >
                    {auditMeta.label}
                  </span>
                  {item.savings && (
                    <span
                      className={cn(
                        "ink-stamp text-[10px] px-1.5 py-0.5 tabular-nums whitespace-nowrap",
                        auditMeta.savingsClass
                      )}
                    >
                      {item.savings}
                    </span>
                  )}
                </div>
                <p className="font-sans text-muted-foreground text-[11px] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
