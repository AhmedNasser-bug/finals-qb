"use client"

import { Fragment, useState, useEffect, useRef, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  TOC_ITEMS,
  SectionId,
  HingeDivider,
  OverviewSection,
  QuickStartSection,
  GameModesSection,
  ScienceSection,
  ScoringSection,
  FlashcardsSection,
  AIImportSection,
  ShortcutsSection,
  TipsSection,
  ProjectLinksSection,
} from "./guide-sections"
import { ArrowLeft, Search, ChevronUp, Github, Layers } from "lucide-react"
import { getActiveSubject } from "@/lib/active-subject-store"
import { loadSubjects } from "@/lib/subject-persistence"
import { resolveGuideReturnNavigation } from "@/lib/navigation/guide-url"

const SECTION_KEYWORDS: Record<SectionId, string> = {
  overview: "active recall local-first offline socratic exam mastery finalist mold",
  "quick-start": "import subject launch select mode setup first run",
  "game-modes": "speedrun blitz hardcore survival practice full revision flashcards timer lives",
  "the-science": "sm-2 supermemo ebbinghaus forgetting curve testing effect bjork hattie metacognitive",
  scoring: "grade s+ s a+ a b+ c+ d+ f accuracy streak chi hesitation latency",
  flashcards: "spaced retrieval repetition sm-2 heatmap retention ease factor interval",
  "ai-import": "wizard preset json schema latex katex mermaid diagram notebooklm prompt path a path b",
  shortcuts: "keyboard hotkey esc enter space hint restart tab focus",
  tips: "cognitive hygiene study habits hints error log interleaving latency heatmap",
  "project-links": "github repo issue contributors open source contract",
}

const STEPS = [
  { num: "01", label: "IMPORT", desc: "Load subject JSON or syllabus" },
  { num: "02", label: "CONFIGURE", desc: "Pick mode & difficulty" },
  { num: "03", label: "ENGAGE", desc: "Active recall & Socratic hints" },
  { num: "04", label: "ANALYZE", desc: "Cognitive telemetry & grade" },
  { num: "05", label: "MASTER", desc: "Spaced retrieval & heatmap" },
] as const

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export function GuidePageContent() {
  const searchParams = useSearchParams()
  const [activeSection, setActiveSection] = useState<SectionId>("overview")
  const [activeStep, setActiveStep] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [activeSubjectName, setActiveSubjectName] = useState<string | null>(null)

  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({})

  // ── Sync Active Subject ───────────────────────────────────────────────────
  useEffect(() => {
    try {
      const paramSubjectId = searchParams.get("subject")
      if (paramSubjectId) {
        const allSubjects = loadSubjects()
        const found = allSubjects.find((s) => s.id === paramSubjectId)
        if (found) {
          setActiveSubjectName(found.name || found.config.title)
          return
        }
      }

      const current = getActiveSubject()
      if (current) {
        setActiveSubjectName(current.name || current.config.title)
      }
    } catch {
      // safe fallback
    }
  }, [searchParams])

  // ── Track Scroll for Active Section & Back to Top ─────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Filtered TOC for search (matches label, id, and section keywords)
  const filteredToc = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return TOC_ITEMS
    return TOC_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        SECTION_KEYWORDS[item.id].toLowerCase().includes(q)
    )
  }, [searchQuery])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId)
          }
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    )

    const els = filteredToc
      .map((item) => sectionRefs.current[item.id])
      .filter((el): el is HTMLElement => Boolean(el))
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [filteredToc])

  const registerSection = (id: SectionId) => (el: HTMLElement | null) => {
    sectionRefs.current[id] = el
  }

  function scrollToSection(id: SectionId) {
    setActiveSection(id)
    const el = sectionRefs.current[id]
    if (el) {
      const yOffset = window.innerWidth < 768 ? -124 : -84
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: "smooth" })
    }
  }

  function scrollToStep(index: number) {
    setActiveStep(index)
    const map: SectionId[] = ["ai-import", "game-modes", "overview", "scoring", "the-science"]
    const target = map[index] ?? "overview"
    if (searchQuery.trim() && !filteredToc.some((item) => item.id === target)) {
      setSearchQuery("")
      requestAnimationFrame(() => scrollToSection(target))
      return
    }
    scrollToSection(target)
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const nav = useMemo(() => resolveGuideReturnNavigation(searchParams), [searchParams])
  const returnHref = nav.href
  const returnLabel = nav.label
  const displaySourceName = nav.sourceName || activeSubjectName

  return (
    <div className="min-h-screen tex-surface text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* ── TOP STICKY NAVIGATION BAR ───────────────────────────────────────── */}
      <header className="sticky top-0 z-50 tex-surface-deep border-b-2 border-frame px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Return to Console */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link
            href={returnHref}
            title={returnLabel}
            aria-label={returnLabel}
            className={cn(
              "ink-btn-primary inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm min-w-0 max-w-[240px] sm:max-w-none",
              FOCUS_CLASS
            )}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{returnLabel}</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 border-l-2 border-frame/30 pl-4 min-w-0">
            <span
              className="w-2 h-2 rounded-full bg-primary border border-frame shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-bold text-foreground tracking-[0.16em] uppercase whitespace-nowrap">
              FINALIST // USER GUIDE
            </span>
            <span className="ink-stamp bg-card text-foreground px-1.5 py-0.5 text-[10px] shrink-0">
              v2.0
            </span>
          </div>
        </div>

        {/* Right: Active Subject Badge & Shortcuts */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {displaySourceName && (
            <span
              className="hidden md:inline-flex items-center gap-1.5 ink-stamp text-[10px] text-status-success border-status-success bg-card px-2.5 py-1"
              title={`Originating Context: ${displaySourceName}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-status-success shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[160px]">{displaySourceName}</span>
            </span>
          )}

          <Link
            href="/subjects"
            title="Switch or import another academic subject"
            aria-label="Switch or import subject"
            className={cn(
              "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 ink-btn bg-card hover:bg-secondary text-foreground text-[10px] font-mono font-bold uppercase tracking-[0.12em] rounded-sm",
              FOCUS_CLASS
            )}
          >
            <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>SUBJECTS</span>
          </Link>

          <a
            href="https://github.com/AhmedNasser-bug/finals-qb"
            target="_blank"
            rel="noopener noreferrer"
            title="Open GitHub Repository"
            aria-label="Open GitHub Repository"
            className={cn(
              "p-2 ink-btn bg-card hover:bg-secondary text-foreground rounded-sm shrink-0",
              FOCUS_CLASS
            )}
          >
            <Github className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* ── HERO BANNER & PROTOCOL STEPPER ─────────────────────────────────── */}
      <div className="tex-surface-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-10 lg:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="ink-stamp bg-foreground text-background px-2.5 py-0.5 text-[10px]">
                  OPERATIONAL USAGE MANUAL
                </span>
                <span className="ink-stamp bg-card text-foreground px-2.5 py-0.5 text-[10px]">
                  SPACED RETRIEVAL KERNEL
                </span>
                <span className="ink-stamp bg-status-success text-status-success-foreground px-2.5 py-0.5 text-[10px]">
                  100% OFFLINE
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground uppercase leading-[1.04] break-words">
                MOLD V2 // SYSTEM GUIDE &amp; PEDAGOGICAL SPECIFICATION
              </h1>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-3xl font-sans leading-relaxed">
                Complete operational documentation for active retrieval protocols, SuperMemo SM-2 interval progression, 2D retention heatmap analysis, and Socratic AI subject authoring.
              </p>
            </div>

            {/* Quick Search Input */}
            <div className="lg:w-80 shrink-0 w-full">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Filter guide topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={cn(
                    "ink-input w-full font-mono text-xs pl-9 py-2.5 placeholder:text-muted-foreground",
                    searchQuery ? "pr-16" : "pr-3",
                    FOCUS_CLASS
                  )}
                  aria-label="Filter documentation topics"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear topic filter"
                    className={cn(
                      "absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-foreground hover:bg-secondary border border-frame rounded-sm font-mono text-[10px] font-bold uppercase cursor-pointer",
                      FOCUS_CLASS
                    )}
                  >
                    CLEAR
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 5-Step Protocol Lifecycle Stepper */}
          <div className="pt-6 border-t-2 border-frame/25">
            <div className="text-[10px] font-mono text-foreground uppercase tracking-[0.18em] font-bold mb-3">
              // THE 5-STEP PROTOCOL LIFECYCLE
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {STEPS.map((step, i) => {
                const isActive = i === activeStep
                return (
                  <button
                    type="button"
                    key={step.num}
                    onClick={() => scrollToStep(i)}
                    aria-pressed={isActive}
                    className={cn(
                      "flex flex-col gap-1 p-3 text-left cursor-pointer min-w-0",
                      isActive ? "ink-btn-primary" : "ink-btn bg-card hover:bg-secondary text-foreground",
                      FOCUS_CLASS
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className={cn(
                          "font-mono text-xs font-bold tabular-nums",
                          isActive ? "text-primary-foreground" : "text-status-warning"
                        )}
                      >
                        {step.num}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[10px] tracking-[0.14em] uppercase",
                          isActive ? "text-primary-foreground" : "text-muted-foreground"
                        )}
                      >
                        STEP
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-bold tracking-wide uppercase break-words">
                      {step.label}
                    </span>
                    <span
                      className={cn(
                        "font-sans text-[11px] leading-snug",
                        isActive ? "text-primary-foreground" : "text-muted-foreground"
                      )}
                    >
                      {step.desc}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Torn-paper seam transitioning from hero cardstock to guide body */}
      <HingeDivider variant="hero" />

      {/* ── MOBILE HORIZONTAL PILL BAR ────────────────────────────────────── */}
      <nav
        aria-label="Guide sections"
        className="md:hidden sticky top-16 z-40 tex-surface-deep border-b-2 border-frame px-3 py-2.5 overflow-x-auto flex items-center gap-2"
      >
        {filteredToc.length === 0 ? (
          <span role="status" className="font-mono text-[10px] text-muted-foreground uppercase py-1">
            No matching topics
          </span>
        ) : (
          filteredToc.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "shrink-0 px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase font-bold border-2 border-frame rounded-sm transition-colors cursor-pointer",
                  isActive
                    ? "bg-foreground text-background"
                    : "bg-card text-foreground hover:bg-secondary",
                  FOCUS_CLASS
                )}
              >
                {item.num} {item.label}
              </button>
            )
          })
        )}
      </nav>

      {/* ── MAIN DUAL-COLUMN CONTENT ───────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex gap-8 flex-1 min-w-0">
        {/* LEFT STICKY TOC SIDEBAR (Desktop) */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-24 ink-frame bg-card p-4 flex flex-col gap-4 rounded-sm">
            <div className="flex items-center justify-between gap-2 border-b-2 border-frame/25 pb-2.5">
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-foreground uppercase">
                TABLE OF CONTENTS
              </span>
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums shrink-0">
                {filteredToc.length} {filteredToc.length === 1 ? "SECTION" : "SECTIONS"}
              </span>
            </div>

            <nav className="flex flex-col space-y-1" aria-label="Table of contents">
              {filteredToc.length === 0 ? (
                <p
                  role="status"
                  className="font-mono text-[10px] text-muted-foreground py-2 uppercase"
                >
                  No matching topics.
                </p>
              ) : (
                filteredToc.map((item) => {
                  const isActive = activeSection === item.id
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      aria-current={isActive ? "location" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 text-left font-mono text-[11px] tracking-wide transition-colors rounded-sm cursor-pointer border-2 min-w-0",
                        isActive
                          ? "bg-foreground text-background border-frame font-bold"
                          : "text-foreground border-transparent hover:bg-secondary hover:border-frame",
                        FOCUS_CLASS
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

            {/* Quick Actions Card */}
            <div className="pt-3 border-t-2 border-frame/25 flex flex-col gap-2 font-mono text-[10px]">
              <Link
                href={returnHref}
                title={returnLabel}
                className={cn(
                  "ink-btn-primary flex items-center justify-center gap-1.5 py-2 px-3 font-bold uppercase tracking-[0.12em] rounded-sm text-center min-w-0",
                  FOCUS_CLASS
                )}
              >
                <ArrowLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{returnLabel.replace("RETURN TO ", "RESUME ")}</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* RIGHT DOCUMENTATION CONTENT */}
        <main className="flex-1 min-w-0 pb-32 flex flex-col gap-12 sm:gap-16">
          {filteredToc.length === 0 ? (
            <div
              role="status"
              aria-live="polite"
              className="ink-frame bg-card rounded-sm p-8 text-center space-y-4"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                No guide sections match &quot;{searchQuery.trim()}&quot;
              </p>
              <p className="font-sans text-sm text-foreground">
                Try another keyword such as SM-2, Mermaid, KaTeX, Survival, or shortcuts.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className={cn(
                  "ink-btn-primary px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm cursor-pointer",
                  FOCUS_CLASS
                )}
              >
                CLEAR FILTER
              </button>
            </div>
          ) : (
            filteredToc.map((item, idx) => {
              let sectionEl: React.ReactNode = null
              switch (item.id) {
                case "overview":
                  sectionEl = <OverviewSection register={registerSection} />
                  break
                case "quick-start":
                  sectionEl = <QuickStartSection register={registerSection} />
                  break
                case "game-modes":
                  sectionEl = <GameModesSection register={registerSection} />
                  break
                case "the-science":
                  sectionEl = <ScienceSection register={registerSection} />
                  break
                case "scoring":
                  sectionEl = <ScoringSection register={registerSection} />
                  break
                case "flashcards":
                  sectionEl = <FlashcardsSection register={registerSection} />
                  break
                case "ai-import":
                  sectionEl = <AIImportSection register={registerSection} />
                  break
                case "shortcuts":
                  sectionEl = <ShortcutsSection register={registerSection} />
                  break
                case "tips":
                  sectionEl = <TipsSection register={registerSection} />
                  break
                case "project-links":
                  sectionEl = <ProjectLinksSection register={registerSection} />
                  break
              }
              return (
                <Fragment key={item.id}>
                  {idx > 0 && <HingeDivider variant="section" />}
                  {sectionEl}
                </Fragment>
              )
            })
          )}
        </main>
      </div>

      {/* ── FLOATING BACK TO TOP BUTTON ────────────────────────────────────── */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          title="Scroll back to top"
          aria-label="Scroll back to top"
          className={cn(
            "ink-btn-primary fixed bottom-6 right-6 z-40 p-3 rounded-sm cursor-pointer animate-fade-in",
            FOCUS_CLASS
          )}
        >
          <ChevronUp className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
