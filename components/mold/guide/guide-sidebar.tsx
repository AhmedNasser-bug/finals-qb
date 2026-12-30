"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SectionId, TocItem } from "@/lib/guide/guide-constants"
import { GUIDE_FOCUS_CLASS } from "./sections/shared"

interface GuideTocProps {
  items: TocItem[]
  activeSection: SectionId
  onSelect: (id: SectionId) => void
}

interface GuideSidebarProps extends GuideTocProps {
  returnHref: string
  returnLabel: string
}

export function GuideMobileToc({ items, activeSection, onSelect }: GuideTocProps) {
  return (
    <nav
      aria-label="Guide sections"
      className="md:hidden sticky top-16 z-40 tex-surface-deep border-b-2 border-frame px-3 py-2 overflow-x-auto flex items-center gap-2"
    >
      {items.length === 0 ? (
        <span
          role="status"
          className="font-mono text-[10px] text-muted-foreground uppercase py-2"
        >
          No matching topics
        </span>
      ) : (
        items.map((item) => {
          const isActive = activeSection === item.id
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "shrink-0 inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase font-bold border-2 border-frame rounded-sm transition-colors cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground hover:bg-secondary",
                GUIDE_FOCUS_CLASS
              )}
            >
              {item.num} {item.label}
            </button>
          )
        })
      )}
    </nav>
  )
}

export function GuideSidebar({
  items,
  activeSection,
  onSelect,
  returnHref,
  returnLabel,
}: GuideSidebarProps) {
  return (
    <aside className="hidden md:block w-64 shrink-0">
      <div className="sticky top-24 ink-frame bg-card rounded-sm">
        <div className="p-4 flex flex-col gap-4 max-h-[calc(100vh-7rem)] overflow-y-auto">
          <div className="flex items-center justify-between gap-2 border-b-2 border-frame/25 pb-2.5">
            <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-foreground uppercase">
              TABLE OF CONTENTS
            </span>
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums shrink-0">
              {items.length} {items.length === 1 ? "SECTION" : "SECTIONS"}
            </span>
          </div>

          <nav className="flex flex-col space-y-1" aria-label="Table of contents">
            {items.length === 0 ? (
              <p
                role="status"
                className="font-mono text-[10px] text-muted-foreground py-2 uppercase"
              >
                No matching topics.
              </p>
            ) : (
              items.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => onSelect(item.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 text-left font-mono text-[11px] tracking-wide transition-colors rounded-sm cursor-pointer border-2 min-w-0",
                      isActive
                        ? "bg-foreground text-background border-frame font-bold"
                        : "text-foreground border-transparent hover:bg-secondary hover:border-frame",
                      GUIDE_FOCUS_CLASS
                    )}
                  >
                    <span
                      className={cn(
                        "text-[10px] font-bold tabular-nums shrink-0",
                        isActive ? "text-background" : "text-muted-foreground"
                      )}
                    >
                      {item.num}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                )
              })
            )}
          </nav>

          <div className="pt-3 border-t-2 border-frame/25 flex flex-col gap-2 font-mono text-[10px]">
            <Link
              href={returnHref}
              title={returnLabel}
              className={cn(
                "ink-btn-primary flex items-center justify-center gap-1.5 py-2 px-3 font-bold uppercase tracking-[0.12em] rounded-sm text-center min-w-0",
                GUIDE_FOCUS_CLASS
              )}
            >
              <ArrowLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{returnLabel.replace("RETURN TO ", "RESUME ")}</span>
            </Link>
          </div>
        </div>
      </div>
    </aside>
  )
}
