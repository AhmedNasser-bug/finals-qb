"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export function SurvivalStressBar({
  timeLimit,
  isRevealed,
}: {
  timeLimit: number
  isRevealed: boolean
}) {
  return (
    <div
      className="h-2.5 bg-surface-deep border-b-2 border-frame w-full overflow-hidden"
      aria-hidden="true"
    >
      {/* h-2.5 (10px) - border-b-2 (2px) = 8px inner fill height */}
      <div
        key={`${timeLimit}-${isRevealed}`}
        className={cn(
          "h-full bg-status-danger survival-stress-fill",
          !isRevealed && "survival-stress-fill-active"
        )}
        style={!isRevealed ? { animationDuration: `${timeLimit}s` } : undefined}
      />
    </div>
  )
}
