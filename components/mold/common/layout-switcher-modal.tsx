'use client'

import React, { useEffect, useRef } from 'react'
import { usePageLayout } from '@/lib/layouts/layout-context'
import { LayoutGrid, Check, X, PanelLeft, Minimize2, Columns, Sparkles } from 'lucide-react'

interface LayoutSwitcherModalProps {
  onClose: () => void
}

function getLayoutIcon(name: string) {
  switch (name) {
    case 'Sparkles':
      return <Sparkles className="w-5 h-5" aria-hidden="true" />
    case 'Minimize2':
      return <Minimize2 className="w-5 h-5" aria-hidden="true" />
    case 'Columns':
      return <Columns className="w-5 h-5" aria-hidden="true" />
    case 'Sidebar':
    default:
      return <PanelLeft className="w-5 h-5" aria-hidden="true" />
  }
}

export function LayoutSwitcherModal({ onClose }: LayoutSwitcherModalProps) {
  const { activeLayoutId, setLayoutId, availableLayouts } = usePageLayout()
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (modalRef.current) modalRef.current.focus()
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (e.shiftKey && (document.activeElement === first || document.activeElement === modalRef.current || !modalRef.current.contains(document.activeElement))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (document.activeElement === last || !modalRef.current.contains(document.activeElement))) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="layout-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="ink-frame tex-surface w-full max-w-xl rounded-sm overflow-hidden flex flex-col max-h-[85vh] animate-ink-snap">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b-2 border-frame bg-surface-deep">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="p-2 rounded-sm border-2 border-frame bg-primary text-primary-foreground shadow-ink-sm shrink-0">
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] mb-1">
                {'// WORKSPACE LAYOUTS'}
              </span>
              <h2
                id="layout-modal-title"
                className="font-serif font-black text-xl sm:text-2xl leading-tight text-foreground break-words"
              >
                Page Layout Architecture
              </h2>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-0.5 leading-snug">
                Switch workspace ergonomics and structural presentation modes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1 shrink-0 focus-ring"
            aria-label="Close layout selector"
            title="Close layout selector (Esc)"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">ESC</span>
          </button>
        </div>

        {/* Layouts Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-3">
          {availableLayouts.map((layout) => {
            const isSelected = layout.id === activeLayoutId
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => setLayoutId(layout.id)}
                aria-pressed={isSelected}
                title={`Apply layout: ${layout.name}`}
                aria-label={`Select layout ${layout.name}`}
                className={`w-full text-left p-4 rounded-sm border-2 transition-[background-color,border-color,box-shadow] flex items-center justify-between gap-3 group focus-ring ${
                  isSelected
                    ? 'border-frame bg-primary/20 text-foreground shadow-ink-sm'
                    : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-sm border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-frame bg-primary text-primary-foreground'
                        : 'border-frame/50 bg-surface-deep text-foreground group-hover:border-frame'
                    }`}
                  >
                    {getLayoutIcon(layout.iconName)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-sans text-sm font-bold text-foreground break-words">
                        {layout.name}
                      </span>
                      <span className="ink-stamp inline-block border-frame/60 bg-surface-deep px-1.5 py-0.5 text-[10px] text-foreground">
                        {layout.label}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-muted-foreground mt-1 max-w-sm leading-snug break-words">
                      {layout.description}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {isSelected ? (
                    <span className="ink-stamp inline-flex items-center gap-1 px-2.5 py-1 bg-primary text-primary-foreground text-[10px]">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      ACTIVE
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground group-hover:text-foreground transition-colors">
                      Select →
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t-2 border-frame bg-surface-deep flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground break-all min-w-0">
            Active: <span className="text-foreground">{activeLayoutId}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            title="Apply and close (Esc)"
            aria-label="Apply layout and close modal"
            className="ink-btn-primary rounded-sm px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] focus-ring"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
