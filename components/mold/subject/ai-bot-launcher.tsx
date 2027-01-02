"use client"

import React from "react"
import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { AI_BOT_LAUNCHERS, type AiBotId } from "@/lib/subject/importer-messages"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

function BotLogo({ id, className }: { id: AiBotId; className?: string }) {
  switch (id) {
    case "gemini":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn("w-5 h-5 shrink-0", className)}
          fill="currentColor"
        >
          <path d="M12 2C12.8 7.6 16.4 11.2 22 12C16.4 12.8 12.8 16.4 12 22C11.2 16.4 7.6 12.8 2 12C7.6 11.2 11.2 7.6 12 2Z" />
        </svg>
      )
    case "chatgpt":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn("w-5 h-5 shrink-0", className)}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="7.2" r="3.4" />
          <circle cx="16.2" cy="9.6" r="3.4" />
          <circle cx="16.2" cy="14.4" r="3.4" />
          <circle cx="12" cy="16.8" r="3.4" />
          <circle cx="7.8" cy="14.4" r="3.4" />
          <circle cx="7.8" cy="9.6" r="3.4" />
        </svg>
      )
    case "claude":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn("w-5 h-5 shrink-0", className)}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        >
          <path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7M8.4 3.2l7.2 17.6M20.8 8.4 3.2 15.6" />
        </svg>
      )
    case "deepseek":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn("w-5 h-5 shrink-0", className)}
          fill="currentColor"
        >
          <path d="M3.5 13.8c1.7 3.8 5.4 6.2 9.7 6.2 4.3 0 7.7-2.4 8.3-6.1-1.3.8-2.6 1.1-4.1.9.6-1.2.8-2.5.4-3.7-1.1.9-2.2 1.2-3.5 1-.7-2.8-2.9-5.3-5.9-6.1.3 1.7-.1 3.3-1.2 4.6-1.4-1.3-2.9-2-4.6-2 .9 1.6 1.1 3.4.9 5.2ZM15.2 13.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
        </svg>
      )
  }
}

interface AiBotLauncherProps {
  compact?: boolean
  className?: string
}

export function AiBotLauncher({ compact = false, className }: AiBotLauncherProps) {
  return (
    <div className={cn("ink-frame-sm bg-card rounded-sm", compact ? "p-3 space-y-2.5" : "p-4 space-y-3", className)}>
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        Open an AI
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {AI_BOT_LAUNCHERS.map((bot) => {
          const isRecommended = Boolean(bot.badge)
          return (
            <a
              key={bot.id}
              href={bot.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "ink-btn rounded-sm min-h-[44px] min-w-0 flex items-center justify-between gap-2.5 text-left transition-colors bg-surface-deep hover:bg-secondary text-foreground",
                compact ? "p-2.5" : "p-3",
                FOCUS_CLASS
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={cn(
                    "w-9 h-9 rounded-sm border-2 border-frame flex items-center justify-center shrink-0",
                    isRecommended
                      ? "bg-accent text-accent-foreground"
                      : "bg-card text-foreground"
                  )}
                >
                  <BotLogo id={bot.id} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-foreground break-words">
                      {bot.name}
                    </span>
                    {bot.badge && (
                      <span className="ink-stamp bg-accent text-accent-foreground px-1.5 py-0.5 text-[9px] leading-none rounded-sm shrink-0">
                        {bot.badge}
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-muted-foreground mt-0.5 truncate">
                    {bot.recommendedMode}
                  </p>
                </div>
              </div>
              <ExternalLink
                className="w-3.5 h-3.5 text-muted-foreground shrink-0"
                aria-hidden="true"
              />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          )
        })}
      </div>
    </div>
  )
}
