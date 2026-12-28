"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  Terminal as TerminalIcon, 
  BookOpen, 
  Trophy, 
  RotateCcw, 
  Plus,
  BarChart3,
  Sparkles,
  FileText,
  FileCode,
  FileCheck,
  ChevronDown,
  ChevronRight,
  FolderDown,
  Palette,
  LayoutGrid,
  HelpCircle,
  MessageSquarePlus,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { GuideLink } from "@/components/mold/common/guide-link"

interface SideNavBarProps {
  subjectId: string
  activeView: "home" | "stats"
  onShowDashboard: () => void
  onShowStats: () => void
  onShowEncyclopedia: () => void
  onShowGallery: () => void
  onChangeSubject: () => void
  onImportNew: () => void
  onAddQuestions: () => void
  onInitialize: () => void
  onDownloadHtml: () => void
  onDownloadPdf: () => void
  onDownloadSolvedPdf: () => void
  onShowThemeModal?: () => void
  onShowLayoutModal?: () => void
}

export function SideNavBar({
  subjectId,
  activeView,
  onShowDashboard,
  onShowStats,
  onShowEncyclopedia,
  onShowGallery,
  onChangeSubject,
  onImportNew,
  onAddQuestions,
  onInitialize,
  onDownloadHtml,
  onDownloadPdf,
  onDownloadSolvedPdf,
  onShowThemeModal,
  onShowLayoutModal,
}: SideNavBarProps) {
  const [exportExpanded, setExportExpanded] = useState(true)

  return (
    <aside className="hidden md:flex flex-col gap-3 p-4 w-64 h-[calc(100vh-64px)] tex-surface-deep border-r-[2.5px] border-frame fixed left-0 top-16 z-40 select-none overflow-y-auto">
      {/* Subject Identity Header */}
      <div className="px-2 pb-3 border-b-2 border-frame/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-foreground text-background border-2 border-frame flex items-center justify-center shrink-0">
            <TerminalIcon className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-foreground font-bold">STUDY PROFILE</div>
            <div className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.1em] truncate tabular-nums">
              ID: {subjectId.substring(0, 8).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      <nav className="flex flex-col gap-3 flex-1" aria-label="Main application navigation">
        {/* ── Section: Views & Progression ── */}
        <div className="flex flex-col gap-1">
          <span className="px-3 font-mono text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
            NAVIGATION
          </span>
          <button
            type="button"
            onClick={onShowDashboard}
            aria-current={activeView === "home" ? "page" : undefined}
            title="Navigate to Dashboard (Mode Selection and Session Configuration)"
            aria-label="Navigate to Dashboard mode selection and session setup"
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm transition-colors focus-ring border-2",
              activeView === "home"
                ? "bg-primary text-primary-foreground font-bold border-frame shadow-ink-sm"
                : "text-foreground border-transparent hover:bg-secondary hover:border-frame/40"
            )}
          >
            <TerminalIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onShowStats}
            aria-current={activeView === "stats" ? "page" : undefined}
            title="View comprehensive study statistics, daily missions, and performance history"
            aria-label="View comprehensive study statistics, daily missions, and performance history"
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm transition-colors focus-ring border-2",
              activeView === "stats"
                ? "bg-primary text-primary-foreground font-bold border-frame shadow-ink-sm"
                : "text-foreground border-transparent hover:bg-secondary hover:border-frame/40"
            )}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>Statistics</span>
          </button>

          <button
            type="button"
            onClick={onShowEncyclopedia}
            title="Open interactive subject encyclopedia and key terminology definitions"
            aria-label="Open interactive subject encyclopedia and key terminology definitions"
            className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>Encyclopedia</span>
          </button>

          <button
            type="button"
            onClick={onShowGallery}
            title="View unlocked trophies, badges, and mastery achievements"
            aria-label="View unlocked trophies, badges, and mastery achievements"
            className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>Achievements</span>
          </button>

          <GuideLink
            source="side_nav"
            title="Open comprehensive user usage guide, game modes manual, and cognitive strategies"
            aria-label="Open comprehensive user usage guide"
            className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>User Guide</span>
          </GuideLink>
        </div>

        {/* ── Section: Subject & Question Bank ── */}
        <div className="flex flex-col gap-1 pt-2 border-t-2 border-frame/25">
          <span className="px-3 font-mono text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
            SUBJECT BANK
          </span>
          <button
            type="button"
            onClick={onChangeSubject}
            title="Switch to another subject module in your library"
            aria-label="Switch to another subject module in your library"
            className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>Switch Subject</span>
          </button>

          <button
            type="button"
            onClick={onAddQuestions}
            title="Open AI Pedagogical Question Generator Wizard"
            aria-label="Open AI Pedagogical Question Generator Wizard"
            className="flex items-center justify-between px-3 py-2 text-foreground hover:bg-secondary border-2 border-transparent hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-status-warning shrink-0" aria-hidden="true" />
              <span className="truncate">Add questions</span>
            </div>
            <span className="ink-stamp bg-foreground text-background px-1.5 py-0.5 text-[8px] shrink-0">
              AI
            </span>
          </button>

          <button
            type="button"
            onClick={onImportNew}
            title="Import new custom subject from a JSON document"
            aria-label="Import new custom subject from a JSON document"
            className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> <span>Import JSON</span>
          </button>
        </div>

        {/* ── Section: Appearance & Workspaces ── */}
        <div className="flex flex-col gap-1 pt-2 border-t-2 border-frame/25">
          <span className="px-3 font-mono text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
            APPEARANCE
          </span>
          {onShowThemeModal && (
            <button
              type="button"
              onClick={onShowThemeModal}
              title="Change color theme palette and phosphor aesthetic"
              aria-label="Open color theme switcher modal"
              className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
            >
              <Palette className="w-3.5 h-3.5 text-foreground shrink-0" aria-hidden="true" /> <span>Themes</span>
            </button>
          )}
          {onShowLayoutModal && (
            <button
              type="button"
              onClick={onShowLayoutModal}
              title="Switch page workspace layout architecture"
              aria-label="Open page layout switcher modal"
              className="flex items-center gap-2.5 px-3 py-2 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-[0.14em] text-left w-full cursor-pointer rounded-sm focus-ring"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-foreground shrink-0" aria-hidden="true" /> <span>Layouts</span>
            </button>
          )}
        </div>

        {/* ── Section: Bundled Export & Study Materials ── */}
        <div className="flex flex-col gap-1 pt-2 border-t-2 border-frame/25">
          <button
            type="button"
            onClick={() => setExportExpanded(!exportExpanded)}
            aria-expanded={exportExpanded}
            aria-controls="study-exports-bundle"
            title="Toggle Export Study Materials menu"
            className="flex items-center justify-between px-3 py-1.5 text-foreground hover:bg-secondary transition-colors cursor-pointer w-full text-left rounded-sm focus-ring"
          >
            <div className="flex items-center gap-2">
              <FolderDown className="w-3.5 h-3.5 text-foreground shrink-0" aria-hidden="true" />
              <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                STUDY EXPORTS
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="ink-stamp bg-card text-foreground border-frame/60 px-1.5 py-0.5 text-[8px] tabular-nums">
                3
              </span>
              {exportExpanded ? (
                <ChevronDown className="w-3 h-3 text-foreground" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3 h-3 text-foreground" aria-hidden="true" />
              )}
            </div>
          </button>

          {exportExpanded && (
            <div id="study-exports-bundle" className="flex flex-col gap-1 pl-2 border-l-2 border-frame/50 ml-3.5 py-0.5 animate-slide-up">
              <button
                type="button"
                onClick={onDownloadHtml}
                title="Export offline interactive HTML study package"
                aria-label="Export offline interactive HTML study package"
                className="flex items-center justify-between px-2.5 py-1.5 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-wider text-left w-full cursor-pointer rounded-sm focus-ring group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileCode className="w-3 h-3 text-status-info shrink-0" aria-hidden="true" />
                  <span className="truncate">HTML Sheet</span>
                </div>
                <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 text-status-info bg-card border border-status-info rounded-sm shrink-0">
                  HTML
                </span>
              </button>

              <button
                type="button"
                onClick={onDownloadPdf}
                title="Generate clean printable PDF question sheet"
                aria-label="Generate clean printable PDF question sheet"
                className="flex items-center justify-between px-2.5 py-1.5 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-wider text-left w-full cursor-pointer rounded-sm focus-ring group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-3 h-3 text-status-warning shrink-0" aria-hidden="true" />
                  <span className="truncate">Questions PDF</span>
                </div>
                <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 text-status-warning bg-card border border-status-warning rounded-sm shrink-0">
                  PDF
                </span>
              </button>

              <button
                type="button"
                onClick={onDownloadSolvedPdf}
                title="Generate complete solved PDF with explanations, hints, and diagrams"
                aria-label="Generate complete solved PDF with explanations, hints, and diagrams"
                className="flex items-center justify-between px-2.5 py-1.5 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors font-mono text-[10px] uppercase tracking-wider text-left w-full cursor-pointer rounded-sm focus-ring group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileCheck className="w-3 h-3 text-status-success shrink-0" aria-hidden="true" />
                  <span className="truncate">Solved PDF</span>
                </div>
                <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 text-status-success bg-card border border-status-success rounded-sm shrink-0">
                  SOLVED
                </span>
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Bottom Sticky Action Bar */}
      <div className="mt-auto pt-3 border-t-2 border-frame/40 flex flex-col gap-2.5">
        <a
          href="https://docs.google.com/forms/d/1LrdMb8QiGbB01tDw6DJd-tQl_ix3ldxaSND-4vkKJJc/edit"
          target="_blank"
          rel="noopener noreferrer"
          title="Submit Feedback & Feature Requests (opens Google Form)"
          aria-label="Submit Feedback Form (opens in new tab)"
          className="ink-btn w-full flex items-center justify-center gap-2 py-2 px-3 bg-card hover:bg-secondary text-foreground font-mono text-[9px] uppercase font-bold tracking-[0.14em] rounded-sm focus-ring group"
        >
          <MessageSquarePlus className="w-3.5 h-3.5 text-foreground shrink-0" aria-hidden="true" />
          <span>FEEDBACK FORM</span>
        </a>

        <button
          type="button"
          onClick={onInitialize}
          title="Launch active game session (Press Enter)"
          aria-label="Start active quiz session"
          className="ink-btn-primary w-full font-mono text-[10px] py-3 tracking-[0.18em] font-bold uppercase cursor-pointer rounded-sm focus-ring"
        >
          START QUIZ [↵]
        </button>
      </div>
    </aside>
  )
}
