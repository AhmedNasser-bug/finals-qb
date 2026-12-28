"use client"

import React, { useEffect, useId, useRef, useState } from "react"

export function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-mono rounded-sm border-2 border-border bg-surface-deep px-2.5 py-1">
      <span className="text-muted-foreground uppercase tracking-[0.08em] text-[10px] font-bold">{label}</span>
      <span className="text-foreground font-bold tabular-nums">{value}</span>
    </div>
  )
}

export function CloseIcon() {
  return (
    <svg aria-hidden="true" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

export function InfoToolbox({ content }: { content: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const isOpenRef = useRef(false)
  const openedByFocusRef = useRef(false)
  const tooltipId = useId()

  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        openedByFocusRef.current = false
        isOpenRef.current = false
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleEscape, { capture: true })
    return () => window.removeEventListener("keydown", handleEscape, { capture: true })
  }, [isOpen])

  const handleMouseEnter = () => {
    openedByFocusRef.current = false
    isOpenRef.current = true
    setIsOpen(true)
  }

  const handleMouseLeave = () => {
    openedByFocusRef.current = false
    isOpenRef.current = false
    setIsOpen(false)
  }

  const handleFocus = () => {
    if (!isOpenRef.current) {
      openedByFocusRef.current = true
      isOpenRef.current = true
      setIsOpen(true)
    }
  }

  const handleBlur = () => {
    openedByFocusRef.current = false
    isOpenRef.current = false
    setIsOpen(false)
  }

  const handleClick = () => {
    if (openedByFocusRef.current) {
      openedByFocusRef.current = false
      isOpenRef.current = true
      setIsOpen(true)
      return
    }
    const next = !isOpenRef.current
    isOpenRef.current = next
    setIsOpen(next)
  }

  return (
    <span
      data-info-toolbox-open={isOpen ? "true" : undefined}
      className="relative inline-block ml-2 select-none align-middle"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
        aria-label="Help information details"
        aria-expanded={isOpen}
        aria-describedby={isOpen ? tooltipId : undefined}
        className="w-6 h-6 min-w-[24px] min-h-[24px] rounded-sm border-2 border-frame bg-card text-foreground text-[11px] font-mono font-bold inline-flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        i
      </button>
      {isOpen && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-64 max-w-[calc(100vw-3rem)] p-3 bg-popover ink-frame-sm rounded-sm text-xs leading-relaxed text-popover-foreground z-50 font-sans font-normal normal-case tracking-normal text-left animate-fade-in block"
        >
          <span aria-hidden="true" className="absolute bottom-full left-1/2 -translate-x-1/2 border-[9px] border-transparent border-b-frame pointer-events-none" />
          <span aria-hidden="true" className="absolute bottom-full left-1/2 -translate-x-1/2 mb-[-2px] border-[7px] border-transparent border-b-popover pointer-events-none" />
          {content}
        </span>
      )}
    </span>
  )
}
