"use client"

import { Fragment, useState, useEffect, useRef, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { ChevronUp, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { getActiveSubject } from "@/lib/active-subject-store"
import { loadSubjects } from "@/lib/subject-persistence"
import { resolveGuideReturnNavigation } from "@/lib/navigation/guide-url"
import {
  TOC_ITEMS,
  SECTION_KEYWORDS,
  SECTION_COMPONENTS,
  GUIDE_FOCUS_CLASS,
  HingeDivider,
  type SectionId,
} from "./guide-sections"
import { GuideNavBar } from "./guide-nav-bar"
import { GuideMobileToc, GuideSidebar } from "./guide-sidebar"

const STEPS = [
  { num: "01", label: "FORGE", desc: "Quick Forge or AI Wizard", target: "ai-import" },
  { num: "02", label: "PLAN", desc: "Roadmap goal & presets", target: "roadmap" },
  { num: "03", label: "ENGAGE", desc: "7 modes & live recall", target: "game-modes" },
  { num: "04", label: "UNLOCK", desc: "Grades, streaks & trophies", target: "achievements" },
  { num: "05", label: "MASTER", desc: "SM-2 & spaced retrieval", target: "the-science" },
] as const satisfies ReadonlyArray<{ num: string; label: string; desc: string; target: SectionId }>

export function GuidePageContent() {
  const searchParams = useSearchParams()
  const [activeSection, setActiveSection] = useState<SectionId>("overview")
  const [activeStep, setActiveStep] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [activeSubjectName, setActiveSubjectName] = useState<string | null>(null)
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({})

  useEffect(() => {
    try {
      const paramSubjectId = searchParams.get("subject")
      if (paramSubjectId) {
        const found = loadSubjects().find((s) => s.id === paramSubjectId)
        if (found) {
          setActiveSubjectName(found.name || found.config.title)
          return
        }
      }
      const current = getActiveSubject()
      if (current) setActiveSubjectName(current.name || current.config.title)
    } catch {
      // safe fallback
    }
  }, [searchParams])

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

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
          if (entry.isIntersecting) setActiveSection(entry.target.id as SectionId)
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
    if (!el) return
    const yOffset = window.innerWidth < 768 ? -124 : -84
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset + yOffset, behavior: "smooth" })
  }

  function scrollToStep(index: number) {
    setActiveStep(index)
    const target = STEPS[index]?.target ?? "overview"
    if (searchQuery.trim() && !filteredToc.some((item) => item.id === target)) {
      setSearchQuery("")
      requestAnimationFrame(() => scrollToSection(target))
      return
    }
    scrollToSection(target)
  }

  const nav = useMemo(() => resolveGuideReturnNavigation(searchParams), [searchParams])
  const displaySourceName = nav.sourceName || activeSubjectName

  return (
    <div className="min-h-screen tex-surface text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      <GuideNavBar returnHref={nav.href} returnLabel={nav.label} displaySourceName={displaySourceName} />

      <div className="tex-surface-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-10 lg:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="ink-stamp bg-foreground text-background px-2.5 py-0.5 text-[10px]">OPERATIONAL MANUAL</span>
                <span className="ink-stamp bg-card text-foreground px-2.5 py-0.5 text-[10px]">SPACED RETRIEVAL KERNEL</span>
                <span className="ink-stamp bg-status-success text-status-success-foreground px-2.5 py-0.5 text-[10px]">LOCAL-FIRST</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground uppercase leading-[1.04] break-words">
                FINALIST // USER GUIDE &amp; LEARNING SPECIFICATION
              </h1>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-3xl font-sans leading-relaxed">
                Complete documentation for the Adaptive Roadmap, 7 active-recall modes, live achievements, SuperMemo SM-2 spacing, 12 Archival Print Editions, and Socratic AI subject authoring.
              </p>
            </div>

            <div className="lg:w-80 shrink-0 w-full">
              <div className="relative">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Filter guide topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={cn("ink-input w-full min-h-[44px] sm:min-h-[40px] font-mono text-xs pl-9 py-2.5 placeholder:text-muted-foreground", searchQuery ? "pr-20" : "pr-3", GUIDE_FOCUS_CLASS)}
                  aria-label="Filter documentation topics"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear topic filter"
                    className={cn("absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-0 px-2 text-foreground hover:bg-secondary border border-frame rounded-sm font-mono text-[10px] font-bold uppercase cursor-pointer", GUIDE_FOCUS_CLASS)}
                  >
                    CLEAR
                  </button>
                )}
              </div>
            </div>
          </div>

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
                    className={cn("flex flex-col gap-1 p-3 min-h-[44px] text-left cursor-pointer min-w-0", isActive ? "ink-btn-primary" : "ink-btn bg-card hover:bg-secondary text-foreground", GUIDE_FOCUS_CLASS)}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className={cn("font-mono text-xs font-bold tabular-nums", isActive ? "text-primary-foreground" : "text-status-warning")}>{step.num}</span>
                      <span className={cn("font-mono text-[10px] tracking-[0.14em] uppercase", isActive ? "text-primary-foreground" : "text-muted-foreground")}>STEP</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold tracking-wide uppercase break-words">{step.label}</span>
                    <span className={cn("font-sans text-[11px] leading-snug", isActive ? "text-primary-foreground" : "text-muted-foreground")}>{step.desc}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <HingeDivider variant="hero" />
      <GuideMobileToc items={filteredToc} activeSection={activeSection} onSelect={scrollToSection} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex gap-8 flex-1 min-w-0">
        <GuideSidebar items={filteredToc} activeSection={activeSection} onSelect={scrollToSection} returnHref={nav.href} returnLabel={nav.label} />

        <main className="flex-1 min-w-0 pb-32 flex flex-col gap-12 sm:gap-16">
          {filteredToc.length === 0 ? (
            <div role="status" aria-live="polite" className="ink-frame bg-card rounded-sm p-8 text-center space-y-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                No guide sections match &quot;{searchQuery.trim()}&quot;
              </p>
              <p className="font-sans text-sm text-foreground">
                Try another keyword such as roadmap, trophies, twitch, SM-2, Mermaid, or shortcuts.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className={cn("ink-btn-primary min-h-[44px] min-w-[44px] sm:min-h-[36px] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm cursor-pointer", GUIDE_FOCUS_CLASS)}
              >
                CLEAR FILTER
              </button>
            </div>
          ) : (
            filteredToc.map((item, idx) => {
              const SectionComponent = SECTION_COMPONENTS[item.id]
              return (
                <Fragment key={item.id}>
                  {idx > 0 && <HingeDivider variant="section" />}
                  <SectionComponent register={registerSection} />
                </Fragment>
              )
            })
          )}
        </main>
      </div>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Scroll back to top"
          aria-label="Scroll back to top"
          className={cn("ink-btn-primary fixed bottom-6 right-6 z-40 min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-3 rounded-sm cursor-pointer animate-fade-in", GUIDE_FOCUS_CLASS)}
        >
          <ChevronUp className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
