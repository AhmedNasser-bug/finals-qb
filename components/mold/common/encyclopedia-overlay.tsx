"use client"

import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { formatLabel } from "@/lib/mold-types"
import type { FullSubjectData } from "@/lib/mold-types"

interface EncyclopediaOverlayProps {
  subject: FullSubjectData
  onClose: () => void
}

export function EncyclopediaOverlay({ subject, onClose }: EncyclopediaOverlayProps) {
  const { terminology } = subject
  const categories = Object.keys(terminology ?? {})
  const [activeCategory, setActiveCategory] = useState<string>(categories[0] ?? "")
  const [search, setSearch] = useState("")
  const overlayRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Capture-phase Escape prevents parent bubble listeners from racing when closing
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", onKey, { capture: true })
    return () => window.removeEventListener("keydown", onKey, { capture: true })
  }, [onClose])

  // Focus search on '/' key (guarded so empty-state renders remain valid)
  useEffect(() => {
    function onGlobalKey(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        searchInputRef.current &&
        document.activeElement !== searchInputRef.current
      ) {
        e.preventDefault()
        searchInputRef.current.focus()
      }
    }
    window.addEventListener("keydown", onGlobalKey)
    return () => window.removeEventListener("keydown", onGlobalKey)
  }, [])

  // Trap focus inside overlay
  useEffect(() => {
    const el = overlayRef.current
    if (el) el.focus()

    function handleTab(e: KeyboardEvent) {
      if (e.key !== "Tab" || !el) return

      const focusable = el.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === el ||
          !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        last.focus()
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleTab)
    return () => document.removeEventListener("keydown", handleTab)
  }, [])

  const entries = terminology?.[activeCategory] ?? []
  const hasSearch = search.trim()
  const loweredSearch = hasSearch.toLowerCase()
  const filtered = hasSearch
    ? entries.filter(
        (e) =>
          e.term.toLowerCase().includes(loweredSearch) ||
          e.definition.toLowerCase().includes(loweredSearch)
      )
    : entries

  if (categories.length === 0) {
    return (
      <div
        ref={overlayRef}
        tabIndex={-1}
        className="fixed inset-0 z-50 flex flex-col overflow-y-auto ink-modal-backdrop backdrop-blur-sm p-4 outline-none"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
        aria-labelledby="encyclopedia-title"
      >
        <div
          className="my-auto mx-auto ink-frame tex-surface rounded-sm p-6 sm:p-8 max-w-sm w-full text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] mb-3 leading-none">
            {"// ENCYCLOPEDIA"}
          </span>
          <h2 id="encyclopedia-title" className="font-serif font-black text-xl text-foreground mb-2">
            Encyclopedia
          </h2>
          <p role="status" aria-live="polite" className="font-sans text-sm text-muted-foreground leading-relaxed">
            No terminology data found in this subject.
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close encyclopedia overlay"
            title="Close encyclopedia overlay (Esc)"
            className="ink-btn bg-card text-foreground hover:bg-secondary mt-6 font-mono text-xs font-bold uppercase tracking-[0.14em] px-4 py-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            CLOSE
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto ink-modal-backdrop backdrop-blur-sm p-4 animate-fade-in outline-none"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-labelledby="encyclopedia-title"
    >
      <div
        className="my-auto mx-auto ink-frame tex-surface rounded-sm w-full max-w-3xl flex flex-col max-h-[85vh] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none">
                {"// ENCYCLOPEDIA"}
              </span>
              <span className="ink-stamp inline-block bg-primary text-primary-foreground px-2 py-0.5 text-[10px] leading-none break-words">
                {subject.config.title}
              </span>
            </div>
            <h2
              id="encyclopedia-title"
              className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight break-words"
            >
              Terminology Index
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close encyclopedia"
            title="Close encyclopedia (Esc)"
            className="ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <CloseIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">ESC</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row flex-1 min-h-0">
          {/* Category sidebar / horizontal strip on mobile */}
          <nav
            className="w-full sm:w-48 shrink-0 border-b-2 sm:border-b-0 sm:border-r-2 border-frame bg-surface-deep flex sm:flex-col gap-1 p-2 overflow-x-auto sm:overflow-x-visible sm:overflow-y-auto"
            aria-label="Terminology categories"
          >
            {categories.map((cat) => {
              const count = terminology?.[cat]?.length ?? 0
              const isActive = activeCategory === cat
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat)
                    setSearch("")
                  }}
                  aria-current={isActive ? "page" : undefined}
                  title={`${formatLabel(cat)} (${count} terms)`}
                  className={cn(
                    "shrink-0 sm:shrink sm:w-full flex items-center justify-between gap-2 text-left text-[11px] font-mono px-2.5 py-1.5 rounded-sm transition-colors whitespace-nowrap sm:whitespace-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    isActive
                      ? "ink-frame-sm bg-primary text-primary-foreground font-bold"
                      : "border-2 border-transparent text-foreground hover:border-frame/40 hover:bg-card"
                  )}
                >
                  <span className="sm:truncate min-w-0">{formatLabel(cat)}</span>
                  <span
                    className={cn(
                      "text-[10px] font-mono tabular-nums shrink-0",
                      isActive ? "text-primary-foreground" : "text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Term list */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-card">
            {/* Search */}
            <div className="px-4 py-3 border-b-2 border-frame bg-surface-deep shrink-0 relative">
              <input
                ref={searchInputRef}
                type="search"
                aria-label={`Search ${formatLabel(activeCategory)}`}
                placeholder={`Search ${formatLabel(activeCategory)} (Press '/' to focus)…`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ink-input w-full px-3 py-2 pr-9 text-xs font-mono text-foreground placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear term search"
                  title="Clear term search"
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-foreground hover:bg-secondary px-1.5 py-0.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Entries */}
            <ul className="flex-1 overflow-y-auto divide-y-2 divide-border min-h-0" role="list">
              {filtered.length === 0 ? (
                <li className="px-5 py-8 text-xs font-mono text-foreground text-center">
                  <div role="status" aria-live="polite">
                    No terms match &quot;{search}&quot;
                  </div>
                </li>
              ) : (
                filtered.map((entry, i) => (
                  <li key={`${activeCategory}-${entry.term}-${i}`} className="px-4 sm:px-5 py-3.5 hover:bg-secondary/50 transition-colors">
                    <p className="font-serif text-base font-bold text-foreground leading-tight break-words">
                      {entry.term}
                    </p>
                    <p className="font-sans text-sm text-muted-foreground leading-relaxed mt-1 break-words">
                      {entry.definition}
                    </p>
                  </li>
                ))
              )}
            </ul>

            {/* Footer count */}
            <div className="px-4 sm:px-5 py-2.5 border-t-2 border-frame bg-surface-deep shrink-0 flex flex-wrap justify-between items-center gap-2">
              <span className="text-[10px] font-mono font-bold tabular-nums uppercase tracking-[0.12em] text-foreground break-words">
                {filtered.length} {filtered.length === 1 ? "TERM" : "TERMS"}
                {search && ` MATCHING "${search.toUpperCase()}"`}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground hidden sm:inline">
                Press [/] to search • [ESC] to close
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CloseIcon({ className, 'aria-hidden': ariaHidden }: { className?: string, 'aria-hidden'?: boolean | "true" | "false" }) {
  return (
    <svg className={className} aria-hidden={ariaHidden} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}
