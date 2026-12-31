"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  Activity,
  BookOpen,
  Dices,
  FileCode2,
  FilePlus2,
  FileText,
  HelpCircle,
  Palette,
  Printer,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { RoadmapIconStyle } from "@/lib/roadmap/roadmap-icons"
import { isAudioMuted, toggleAudioMute } from "@/lib/audio/sound-engine"
import { STYLE_LABELS } from "./roadmap-bottom-dock"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface RoadmapToolsModalProps {
  subjectName: string
  termCount: number
  iconStyle: RoadmapIconStyle
  onDownloadHtml: () => void
  onDownloadPdf: () => void
  onDownloadSolvedPdf: () => void
  onShowEncyclopedia: () => void
  onAddQuestions: () => void
  onShareSubject: () => void
  onOpenTheme?: () => void
  onOpenVault: () => void
  onCycleStyle: () => void
  onReroll: () => void
  onReplayTour: () => void
  onOpenFeedback?: () => void
  onClose: () => void
}

export function RoadmapToolsModal({
  subjectName,
  termCount,
  iconStyle,
  onDownloadHtml,
  onDownloadPdf,
  onDownloadSolvedPdf,
  onShowEncyclopedia,
  onAddQuestions,
  onShareSubject,
  onOpenTheme,
  onOpenVault,
  onCycleStyle,
  onReroll,
  onReplayTour,
  onOpenFeedback,
  onClose,
}: RoadmapToolsModalProps) {
  const [muted, setMuted] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMuted(isAudioMuted())
  }, [])

  useEffect(() => {
    const el = dialogRef.current
    const prevFocus = document.activeElement as HTMLElement | null
    el?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== "Tab" || !el) return
      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.tabIndex >= 0)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      if (prevFocus?.isConnected) prevFocus.focus()
    }
  }, [onClose])

  const runAndClose = (fn: () => void) => {
    onClose()
    fn()
  }

  const tileClass = cn(
    "ink-btn bg-card hover:bg-surface-deep text-foreground min-h-[44px] sm:min-h-[40px] px-3 py-2.5 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-2 text-left min-w-0 cursor-pointer",
    FOCUS_CLASS
  )

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="roadmap-tools-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center outline-none"
      onClick={onClose}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="min-w-0 flex-1">
            <span className="ink-stamp inline-block bg-foreground text-background text-[10px] px-2 py-0.5 rounded-sm">
              STUDY TOOLKIT
            </span>
            <h2 id="roadmap-tools-title" className="font-serif font-bold text-xl text-foreground mt-1 truncate">
              {subjectName} — Tools
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study toolkit"
            className={cn(
              "ink-btn bg-card text-foreground min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] p-1.5 rounded-sm inline-flex items-center justify-center cursor-pointer shrink-0",
              FOCUS_CLASS
            )}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-5 min-h-0">
          <section className="space-y-2">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Print & Export
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onClick={() => runAndClose(onDownloadHtml)} className={tileClass}>
                <FileCode2 className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                <span className="truncate">Interactive HTML Sheet</span>
              </button>
              <button type="button" onClick={() => runAndClose(onDownloadPdf)} className={tileClass}>
                <Printer className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
                <span className="truncate">Questions PDF (Print)</span>
              </button>
              <button type="button" onClick={() => runAndClose(onDownloadSolvedPdf)} className={cn(tileClass, "sm:col-span-2")}>
                <FileText className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
                <span className="truncate">Solved Answer Key PDF</span>
              </button>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Deck & Study Tools
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onClick={() => runAndClose(onShowEncyclopedia)} className={tileClass}>
                <BookOpen className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                <span className="truncate">Encyclopedia ({termCount} terms)</span>
              </button>
              <button type="button" onClick={() => runAndClose(onAddQuestions)} className={tileClass}>
                <FilePlus2 className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                <span className="truncate">Add Questions / Flashcards</span>
              </button>
              <button type="button" onClick={() => runAndClose(onShareSubject)} className={cn(tileClass, "sm:col-span-2")}>
                <Share2 className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
                <span className="truncate">Share Subject</span>
              </button>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Appearance, Icons & Sound
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {onOpenTheme && (
                <button type="button" onClick={() => runAndClose(onOpenTheme)} className={tileClass}>
                  <Palette className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                  <span className="truncate">Theme & Graphics (12 Editions)</span>
                </button>
              )}
              <button type="button" onClick={() => runAndClose(onOpenVault)} className={tileClass}>
                <Sparkles className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                <span className="truncate">Icon Vault (16)</span>
              </button>
              <button type="button" onClick={onCycleStyle} className={tileClass}>
                <Sparkles className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
                <span className="truncate">Icon Style: {STYLE_LABELS[iconStyle]}</span>
              </button>
              <button type="button" onClick={onReroll} className={tileClass}>
                <Dices className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
                <span className="truncate">Shuffle Door Icons</span>
              </button>
              <button
                type="button"
                aria-pressed={!muted}
                onClick={() => setMuted(toggleAudioMute())}
                className={cn(tileClass, "sm:col-span-2")}
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-status-danger shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
                )}
                <span>Sound Effects: {muted ? "Muted" : "On"}</span>
              </button>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Help & Telemetry
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" onClick={() => runAndClose(onReplayTour)} className={tileClass}>
                <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Replay Tour</span>
              </button>
              {onOpenFeedback && (
                <button type="button" onClick={() => runAndClose(onOpenFeedback)} className={tileClass}>
                  <FileText className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                  <span className="truncate">Study Check-In</span>
                </button>
              )}
              <Link href="/guide" onClick={onClose} className={tileClass}>
                <BookOpen className="w-4 h-4 text-status-info shrink-0" aria-hidden="true" />
                <span className="truncate">Study Guide</span>
              </Link>
              <Link href="/analytics" onClick={onClose} className={tileClass}>
                <Activity className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
                <span className="truncate">Analytics Lab</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
