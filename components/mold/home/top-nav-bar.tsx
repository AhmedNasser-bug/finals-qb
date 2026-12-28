"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { SignInButton, Show, UserButton } from "@clerk/nextjs"
import { hasClerk } from "@/lib/user-storage"

import {
  Palette,
  LayoutGrid,
  BookOpen,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Sparkles,
  Activity,
  MessageSquarePlus,
  Menu,
  X,
  FolderDown,
  ExternalLink,
} from "lucide-react"
import { GuideLink } from "@/components/mold/common/guide-link"
import { isAudioMuted, toggleAudioMute } from "@/lib/audio/sound-engine"
import { useColorTheme } from "@/lib/themes/theme-context"
import { useGraphics } from "@/lib/graphics/graphics-context"
import { resolveBoilActive } from "@/lib/graphics/graphics-presets"
import { usePurchases } from "@/lib/revenuecat/purchases-context"
import { cn } from "@/lib/utils"

interface TopNavBarProps {
  activeSubjectName?: string
  loadedSubjectsCount?: number
  onShowEncyclopedia?: () => void
  onShowGallery?: () => void
  onImportNew?: () => void
  onAddQuestions?: () => void
  onDownloadHtml?: () => void
  onDownloadPdf?: () => void
  onDownloadSolvedPdf?: () => void
  onShowThemeModal?: () => void
  onShowLayoutModal?: () => void
}

const GUIDANCE_TIPS = [
  "TIP: Tap HINT to get a helpful clue before checking the answer.",
  "TIP: Use Flashcards mode to learn terms before taking multiple-choice quizzes.",
  "TIP: Check your study statistics on the dashboard to track your best streaks.",
  "TIP: Storing your latest 50 quizzes keeps the app running fast.",
  "TIP: Spacing out your reviews helps you remember concepts twice as long.",
  "TIP: Quizzing yourself builds stronger recall than just reading notes.",
  "TIP: Short, focused quizzes help prevent study burnout.",
  "TIP: Reviewing your incorrect answers helps you learn from mistakes.",
  "PROJECT: Source files and dev instructions are hosted at github.com/AhmedNasser-bug/finals-qb",
  "TIP: All your study progress is saved privately on your device."
]

export function TopNavBar({
  activeSubjectName,
  loadedSubjectsCount,
  onShowEncyclopedia,
  onShowGallery,
  onImportNew,
  onAddQuestions,
  onDownloadHtml,
  onDownloadPdf,
  onDownloadSolvedPdf,
  onShowThemeModal,
  onShowLayoutModal,
}: TopNavBarProps) {
  const { themeMode, toggleMode } = useColorTheme()
  const { settings, toggleBoil, prefersReducedMotion } = useGraphics()
  const { hasAiEntitlement, openPaywall } = usePurchases()
  const [tipIndex, setTipIndex] = useState(0)
  const [muted, setMuted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const boilToggleOn = settings.boilEnabled && settings.boilTier !== "static"
  const effectiveBoilActive = resolveBoilActive(settings, prefersReducedMotion)
  const twitchStatusText = boilToggleOn
    ? prefersReducedMotion
      ? "PAUSED"
      : "ON"
    : "OFF"
  const twitchActionLabel = boilToggleOn
    ? prefersReducedMotion
      ? "Ink boil paused by reduced motion. Click to turn off"
      : "Turn off ink boil twitch effect"
    : "Turn on ink boil twitch effect"

  useEffect(() => {
    setMuted(isAudioMuted())
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return
      }
      if (e.key === "m" || e.key === "M") {
        e.preventDefault()
        setMuted(toggleAudioMute())
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % GUIDANCE_TIPS.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  // Auto-close mobile drawer on click outside or Escape
  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [mobileMenuOpen])

  return (
    <nav className="flex justify-between items-center gap-2 w-full px-3 sm:px-6 h-16 tex-surface-deep fixed top-0 z-50 border-b-[2.5px] border-frame select-none">
      {/* Left branding block */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="w-8 h-8 rounded-sm bg-foreground text-background border-2 border-frame flex items-center justify-center shrink-0 ink-boil">
          <ProtocolIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm sm:text-base font-serif font-black tracking-[0.06em] text-foreground uppercase leading-none">FINALIST</p>
          <p className="text-[9px] font-mono font-bold text-muted-foreground tracking-[0.14em] uppercase leading-none mt-1">STUDY SYSTEM</p>
        </div>
      </div>

      {/* Center: study tip feed + GUIDE stamp link */}
      <div className="hidden md:flex items-center justify-center gap-2 flex-1 min-w-0 max-w-md lg:max-w-2xl xl:max-w-[900px] mx-1 lg:mx-3">
        {/* Feed bar — clickable to cycle tips */}
        <button
          type="button"
          onClick={() => setTipIndex((prev) => (prev + 1) % GUIDANCE_TIPS.length)}
          title="Click to cycle next study tip"
          aria-label="Cycle to next study recommendation"
          className="ink-btn hidden lg:flex items-center text-left gap-2 bg-card hover:bg-secondary px-2.5 py-1.5 flex-1 min-w-0 cursor-pointer select-none group rounded-sm focus-ring"
        >
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 bg-primary border border-frame rounded-full shrink-0" aria-hidden="true" />
            <span className="ink-stamp hidden 2xl:inline-block bg-foreground text-background px-2 py-0.5 text-[9px] whitespace-nowrap">
              STUDY TIPS
            </span>
          </div>
          <p className="font-mono text-[10px] xl:text-xs text-foreground font-semibold tracking-wide leading-tight truncate min-w-0 flex-1">
            {GUIDANCE_TIPS[tipIndex]}
          </p>
        </button>

        {/* GUIDE link */}
        <GuideLink
          source="top_nav"
          title="Open comprehensive user guide and learning strategies"
          aria-label="Open comprehensive user guide"
          className="ink-btn-primary inline-flex items-center gap-1.5 px-2.5 py-2 cursor-pointer focus-ring shrink-0 rounded-sm"
        >
          <span className="w-1.5 h-1.5 bg-current rounded-full shrink-0" aria-hidden="true" />
          <span className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase leading-none">
            GUIDE
          </span>
        </GuideLink>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* AI Pass Button */}
        <button
          onClick={() => openPaywall()}
          title={hasAiEntitlement ? "Finalist AI Active — Tap to view details" : "Upgrade to Finalist AI — Tap to unlock"}
          aria-label={hasAiEntitlement ? "Finalist AI Active" : "Upgrade to Finalist AI"}
          type="button"
          className={cn(
            "ink-btn flex items-center justify-center p-1.5 lg:px-2 lg:gap-1 font-mono text-[9px] font-bold tracking-[0.12em] uppercase rounded-sm focus-ring cursor-pointer min-h-[32px] min-w-[32px] select-none shrink-0",
            hasAiEntitlement
              ? "bg-status-success text-status-success-foreground"
              : "bg-card text-foreground hover:bg-primary hover:text-primary-foreground"
          )}
        >
          <Sparkles className="w-4 h-4 lg:w-3 lg:h-3 text-current shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline">AI PASS</span>
        </button>

        {/* Active Subject Badge (extra-large desktop only) */}
        {activeSubjectName && (
          <span
            className="hidden 2xl:inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-status-success border-2 border-status-success/70 bg-card px-2 py-1 tracking-[0.12em] uppercase truncate max-w-[160px] rounded-sm"
            title={activeSubjectName}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-status-success shrink-0" aria-hidden="true" />
            <span className="truncate">{activeSubjectName}</span>
          </span>
        )}

        {/* Loaded Subjects Count (extra-large desktop only) */}
        {loadedSubjectsCount !== undefined && (
          <span className="hidden 2xl:inline-flex items-center text-[10px] font-mono font-bold tabular-nums text-foreground border-2 border-frame/70 bg-card px-2 py-1 tracking-[0.12em] uppercase shrink-0 rounded-sm">
            {loadedSubjectsCount} SUBJECT{loadedSubjectsCount !== 1 ? "S" : ""} LOADED
          </span>
        )}

        {/* Live Ink-Boil TWITCH Toggle (desktop/tablet) */}
        <button
          type="button"
          onClick={toggleBoil}
          aria-pressed={boilToggleOn}
          title={twitchActionLabel}
          aria-label={twitchActionLabel}
          className={cn(
            "ink-btn px-1.5 lg:px-2 py-1.5 font-mono text-[9px] font-bold tracking-[0.12em] uppercase hidden sm:inline-flex items-center gap-1 min-h-[32px] shrink-0 rounded-sm cursor-pointer focus-ring select-none",
            boilToggleOn
              ? "bg-primary text-primary-foreground"
              : "bg-card text-foreground hover:bg-secondary"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "w-2 h-2 rounded-full border border-current shrink-0",
              effectiveBoilActive ? "bg-current" : "bg-transparent"
            )}
          />
          <span>TWITCH</span>
        </button>

        {/* Audio Toggle (desktop/tablet) */}
        <button
          type="button"
          onClick={() => setMuted(toggleAudioMute())}
          aria-pressed={!muted}
          title={muted ? "Unmute audio synthesizer (Press M)" : "Mute audio synthesizer (Press M)"}
          aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
          className="ink-btn bg-card text-foreground hover:bg-secondary p-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] hidden sm:flex items-center justify-center shrink-0 rounded-sm"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 text-foreground" aria-hidden="true" />
          )}
        </button>

        {/* Quick Mode Toggle (Light/Dark) (desktop/tablet) */}
        <button
          type="button"
          onClick={toggleMode}
          title={`Switch to ${themeMode === "dark" ? "Light" : "Dark"} Mode`}
          aria-label={`Switch to ${themeMode === "dark" ? "Light" : "Dark"} Mode`}
          className="ink-btn bg-card text-foreground hover:bg-secondary p-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] hidden sm:flex items-center justify-center shrink-0 rounded-sm"
        >
          {themeMode === "light" ? (
            <Sun className="w-4 h-4 text-status-warning" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 text-foreground" aria-hidden="true" />
          )}
        </button>

        {/* Color Palette Modal Trigger (desktop/tablet) */}
        {onShowThemeModal && (
          <button
            type="button"
            onClick={onShowThemeModal}
            title="Change color theme palette"
            aria-label="Open color theme switcher"
            className="ink-btn bg-card text-foreground hover:bg-secondary p-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] hidden sm:flex items-center justify-center shrink-0 rounded-sm"
          >
            <Palette className="w-4 h-4 text-foreground" aria-hidden="true" />
          </button>
        )}

        {/* Workspace Layout Grid Trigger (tablet/desktop — required across all layouts) */}
        {onShowLayoutModal && (
          <button
            type="button"
            onClick={onShowLayoutModal}
            title="Switch workspace page layout"
            aria-label="Open page layout switcher"
            className="ink-btn bg-card text-foreground hover:bg-secondary p-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] hidden md:flex items-center justify-center shrink-0 rounded-sm"
          >
            <LayoutGrid className="w-4 h-4 text-foreground" aria-hidden="true" />
          </button>
        )}

        {/* Import Subject JSON Trigger (tablet/desktop — icon-only at md, text at lg+) */}
        {onImportNew && (
          <button
            type="button"
            onClick={onImportNew}
            title="Import New Subject JSON"
            aria-label="Import new subject from JSON file"
            className="ink-btn bg-card text-foreground hover:bg-secondary p-1.5 lg:px-2 lg:py-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] hidden md:flex items-center justify-center shrink-0 rounded-sm"
          >
            <FolderDown className="w-4 h-4 lg:hidden text-foreground shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline font-mono text-[9px] font-bold uppercase tracking-[0.12em]">IMPORT</span>
          </button>
        )}

        {/* Analytics Telemetry Lab Link (desktop/tablet) */}
        <Link
          href="/analytics"
          title="Open Microsoft Clarity & Lighthouse Analytics Lab"
          aria-label="Open Telemetry and Lighthouse Analytics Lab"
          className="ink-btn bg-card text-foreground hover:bg-secondary p-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] hidden sm:flex items-center justify-center shrink-0 rounded-sm"
        >
          <Activity className="w-4 h-4 text-status-info" aria-hidden="true" />
        </Link>

        {/* Feedback Submission Form */}
        <a
          href="https://forms.gle/di5VKqVw33pDzrMj7"
          target="_blank"
          rel="noopener noreferrer"
          title="Submit Feedback & Feature Requests (opens Google Form)"
          aria-label="Submit Feedback Form (opens in new tab)"
          className="ink-btn-primary flex items-center lg:gap-1.5 p-1.5 lg:px-2.5 lg:py-1.5 font-mono text-[9px] font-bold tracking-[0.14em] uppercase rounded-sm focus-ring cursor-pointer min-h-[32px] min-w-[32px] justify-center select-none shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-current shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline">FEEDBACK</span>
        </a>

        {/* Mobile Menu Drawer Toggle (mobile only) */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-top-nav-drawer"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="sm:hidden ink-btn bg-card text-foreground hover:bg-secondary p-1.5 focus-ring cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center shrink-0 rounded-sm"
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4 text-foreground" aria-hidden="true" />
          ) : (
            <Menu className="w-4 h-4 text-foreground" aria-hidden="true" />
          )}
        </button>

        {/* Clerk Auth Section */}
        {hasClerk && (
          <div className="flex items-center border-l-2 border-frame/40 pl-2 sm:pl-3 min-h-[28px] shrink-0">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="ink-btn bg-card text-foreground hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-sm focus-ring cursor-pointer"
                >
                  SIGN IN
                </button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <UserButton
                appearance={{
                  elements: {
                    userButtonAvatarBox: "w-6 h-6 border-2 border-frame rounded-sm",
                    userButtonTrigger: "focus-ring cursor-pointer"
                  }
                }}
              />
            </Show>
          </div>
        )}
      </div>

      {/* Floating Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-top-nav-drawer"
          role="region"
          aria-label="Mobile navigation menu"
          className="fixed top-16 left-0 right-0 w-full max-h-[calc(100vh-4rem)] overflow-y-auto tex-surface border-b-[2.5px] border-frame shadow-ink p-4 sm:hidden z-50 animate-slide-up flex flex-col gap-3 font-mono select-none"
        >
          {/* Active Subject and Count card */}
          {(activeSubjectName || loadedSubjectsCount !== undefined) && (
            <div className="ink-frame-sm bg-card flex items-center justify-between gap-2 p-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 bg-status-success rounded-full shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.14em] leading-none">ACTIVE SUBJECT</p>
                  <p className="text-xs font-bold text-foreground truncate mt-1">{activeSubjectName || "Default Subject"}</p>
                </div>
              </div>
              {loadedSubjectsCount !== undefined && (
                <span className="ink-stamp bg-card text-status-success border-status-success/70 px-2 py-0.5 text-[9px] shrink-0 tabular-nums">
                  {loadedSubjectsCount} LOADED
                </span>
              )}
            </div>
          )}

          {/* Controls Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Audio Toggle */}
            <button
              type="button"
              onClick={() => setMuted(toggleAudioMute())}
              aria-pressed={!muted}
              aria-label={muted ? "Unmute audio synthesizer" : "Mute audio synthesizer"}
              className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
            >
              <span className="text-[10px] tracking-[0.14em] uppercase font-bold">AUDIO</span>
              {muted ? (
                <span className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground">
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" /> OFF
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[9px] font-bold text-status-success">
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" /> ON
                </span>
              )}
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleMode}
              aria-label={`Switch to ${themeMode === "dark" ? "Light" : "Dark"} Mode`}
              className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
            >
              <span className="text-[10px] tracking-[0.14em] uppercase font-bold">THEME</span>
              <span className="flex items-center gap-1 text-[9px] font-bold text-foreground">
                {themeMode === "light" ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-status-warning" aria-hidden="true" /> LIGHT
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-foreground" aria-hidden="true" /> DARK
                  </>
                )}
              </span>
            </button>

            {/* Live Ink-Boil TWITCH Toggle */}
            <button
              type="button"
              onClick={toggleBoil}
              aria-pressed={boilToggleOn}
              aria-label={twitchActionLabel}
              title={twitchActionLabel}
              className={cn(
                "ink-btn flex items-center justify-between gap-2 p-2.5 text-left rounded-sm focus-ring cursor-pointer",
                boilToggleOn
                  ? "bg-primary text-primary-foreground"
                  : "bg-card hover:bg-secondary text-foreground"
              )}
            >
              <span className="text-[10px] tracking-[0.14em] uppercase font-bold">TWITCH</span>
              <span className="flex items-center gap-1 text-[9px] font-bold">
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-2 h-2 rounded-full border border-current shrink-0",
                    effectiveBoilActive ? "bg-current" : "bg-transparent"
                  )}
                />
                {twitchStatusText}
              </span>
            </button>

            {/* Color Palette modal trigger */}
            {onShowThemeModal && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onShowThemeModal()
                }}
                aria-label="Open color theme switcher"
                className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
              >
                <span className="text-[10px] tracking-[0.14em] uppercase font-bold">PALETTES</span>
                <Palette className="w-3.5 h-3.5 text-foreground" aria-hidden="true" />
              </button>
            )}

            {/* Page layout switcher */}
            {onShowLayoutModal && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onShowLayoutModal()
                }}
                aria-label="Open page layout switcher"
                className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
              >
                <span className="text-[10px] tracking-[0.14em] uppercase font-bold">LAYOUT</span>
                <LayoutGrid className="w-3.5 h-3.5 text-foreground" aria-hidden="true" />
              </button>
            )}

            {/* Import subject JSON */}
            {onImportNew && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onImportNew()
                }}
                aria-label="Import new subject from JSON file"
                className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
              >
                <span className="text-[10px] tracking-[0.14em] uppercase font-bold">IMPORT JSON</span>
                <FolderDown className="w-3.5 h-3.5 text-foreground" aria-hidden="true" />
              </button>
            )}

            {/* Add Questions Wizard */}
            {onAddQuestions && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onAddQuestions()
                }}
                aria-label="Add questions to active subject"
                className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
              >
                <span className="text-[10px] tracking-[0.14em] uppercase font-bold">ADD QUESTIONS</span>
                <Sparkles className="w-3.5 h-3.5 text-status-warning" aria-hidden="true" />
              </button>
            )}

            {/* Telemetry and Analytics Lab Link */}
            <Link
              href="/analytics"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Open Telemetry and Lighthouse Analytics Lab"
              className="ink-btn flex items-center justify-between gap-2 p-2.5 bg-card hover:bg-secondary text-foreground text-left rounded-sm focus-ring cursor-pointer"
            >
              <span className="text-[10px] tracking-[0.14em] uppercase font-bold">ANALYTICS LAB</span>
              <Activity className="w-3.5 h-3.5 text-status-info" aria-hidden="true" />
            </Link>
          </div>

          {/* Study Exports Row */}
          {(onDownloadHtml || onDownloadPdf || onDownloadSolvedPdf) && (
            <div className="pt-3 border-t-2 border-frame/30 space-y-2">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.14em]">
                STUDY EXPORTS
              </p>
              <div className="grid grid-cols-3 gap-2">
                {onDownloadHtml && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onDownloadHtml()
                    }}
                    className="ink-btn p-2 bg-card hover:bg-secondary text-foreground text-center text-[9px] font-bold tracking-[0.08em] uppercase rounded-sm focus-ring cursor-pointer"
                  >
                    HTML SHEET
                  </button>
                )}
                {onDownloadPdf && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onDownloadPdf()
                    }}
                    className="ink-btn p-2 bg-card hover:bg-secondary text-foreground text-center text-[9px] font-bold tracking-[0.08em] uppercase rounded-sm focus-ring cursor-pointer"
                  >
                    QUESTIONS PDF
                  </button>
                )}
                {onDownloadSolvedPdf && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onDownloadSolvedPdf()
                    }}
                    className="ink-btn p-2 bg-card hover:bg-secondary text-foreground text-center text-[9px] font-bold tracking-[0.08em] uppercase rounded-sm focus-ring cursor-pointer"
                  >
                    SOLVED PDF
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Full-width action links */}
          <div className="flex flex-col gap-2.5 pt-3 border-t-2 border-frame/30">
            {/* Guide Link */}
            <GuideLink
              source="mobile_drawer"
              onClick={() => setMobileMenuOpen(false)}
              className="ink-btn flex items-center justify-between p-2.5 bg-card hover:bg-secondary text-foreground rounded-sm focus-ring cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-4 h-4 text-foreground shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase">USER GUIDE & STRATEGIES</span>
              </div>
              <span className="ink-stamp bg-foreground text-background px-1.5 py-0.5 text-[9px] shrink-0">READ</span>
            </GuideLink>

            {/* Feedback Submission Form */}
            <a
              href="https://docs.google.com/forms/d/1LrdMb8QiGbB01tDw6DJd-tQl_ix3ldxaSND-4vkKJJc/edit"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Submit Feedback Form (opens in new tab)"
              className="ink-btn-primary flex items-center justify-between p-2.5 rounded-sm focus-ring cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquarePlus className="w-4 h-4 text-current shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase">SUBMIT FEEDBACK</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-current shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </nav>
  )
}

function ProtocolIcon({ className, 'aria-hidden': ariaHidden }: { className?: string, 'aria-hidden'?: boolean | "true" | "false" }) {
  return (
    <svg className={className} aria-hidden={ariaHidden} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
    </svg>
  )
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" /><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
    </svg>
  )
}
