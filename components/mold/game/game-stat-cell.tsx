import * as React from "react"
import { cn } from "@/lib/utils"

export function StatCell({
  label, value, accent, className,
}: {
  label: string; value: string; accent?: boolean; className?: string
}) {
  return (
    <div
      className={cn(
        "ink-frame-sm flex flex-col gap-1 p-3 rounded-sm text-foreground",
        accent ? "bg-primary/15" : "bg-card",
        className
      )}
    >
      <span
        className={cn(
          "font-mono text-[9px] font-bold tracking-[0.14em] uppercase",
          accent ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
      <span className="font-mono text-xl font-black tabular-nums leading-none text-foreground">
        {value}
      </span>
    </div>
  )
}
