"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useGraphics } from "@/lib/graphics/graphics-context"
import { resolveBoilActive } from "@/lib/graphics/graphics-presets"
import { LANDING_SCENES } from "./landing-data"

export function openLaunchModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("finalist:open-launch"))
  }
}

export function swiftJumpTo(id: string) {
  if (typeof window === "undefined") return
  const target = document.getElementById(id)
  if (!target) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY)
  if (reduced) {
    window.scrollTo(0, top)
    return
  }

  const startY = window.scrollY
  const delta = top - startY
  if (Math.abs(delta) < 2) return
  const duration = Math.min(340, Math.max(190, Math.abs(delta) * 0.08))
  const t0 = performance.now()
  let raf = 0

  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / duration)
    const eased = 1 - Math.pow(1 - p, 5)
    window.scrollTo(0, startY + delta * eased)
    if (p < 1) {
      raf = window.requestAnimationFrame(step)
    }
  }
  raf = window.requestAnimationFrame(step)
  return () => window.cancelAnimationFrame(raf)
}

export function FoldEngine({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const lastFocusedRef = useRef<HTMLElement | null>(null)
  const activeIdxRef = useRef(0)

  const { settings, toggleBoil, prefersReducedMotion } = useGraphics()
  const [activeIdx, setActiveIdx] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)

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

  // Listen for Launch modal open trigger
  useEffect(() => {
    const onOpen = () => {
      if (document.activeElement instanceof HTMLElement) {
        lastFocusedRef.current = document.activeElement
      }
      setModalOpen(true)
    }
    window.addEventListener("finalist:open-launch", onOpen)
    return () => window.removeEventListener("finalist:open-launch", onOpen)
  }, [])

  // Focus trap, mount focus, focus restoration, and Escape close for Launch modal
  useEffect(() => {
    if (!modalOpen) return
    const dialog = modalRef.current
    dialog?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false)
        return
      }
      if (e.key !== "Tab" || !dialog) return
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (e.shiftKey) {
        if (active === first || active === dialog) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      lastFocusedRef.current?.focus()
      lastFocusedRef.current = null
    }
  }, [modalOpen])

  // 3D Parallax Cardstock Folding + Scene Tracking + Draw-Path Observer
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const isCoarse = window.matchMedia("(pointer: coarse)").matches

    // Swift Dash Wheel Scroll on desktop fine pointer
    let targetY = window.scrollY
    let currentY = window.scrollY
    let wheelRaf = 0
    let wheelActive = false

    const stepDash = () => {
      const diff = targetY - currentY
      currentY += diff * 0.36
      if (Math.abs(diff) > 0.75) {
        window.scrollTo(0, currentY)
        wheelRaf = window.requestAnimationFrame(stepDash)
      } else {
        window.scrollTo(0, targetY)
        currentY = targetY
        wheelActive = false
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (reduced || isCoarse || e.ctrlKey || e.metaKey) return
      const tgt = e.target as HTMLElement | null
      if (tgt?.closest(".fl-plan-table-wrap") && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      e.preventDefault()
      if (!wheelActive) {
        currentY = window.scrollY
        targetY = window.scrollY
      }
      let dy = e.deltaY
      if (e.deltaMode === 1) dy *= 34
      else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      targetY = Math.max(0, Math.min(maxY, targetY + dy * 1.24))
      if (!wheelActive) {
        wheelActive = true
        wheelRaf = window.requestAnimationFrame(stepDash)
      }
    }

    if (!reduced && !isCoarse) {
      window.addEventListener("wheel", onWheel, { passive: false })
    }

    // Reveal SVG scribble paths on intersection
    const revealEls = root.querySelectorAll<HTMLElement>(".reveal-svg")
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view")
          }
        })
      },
      { threshold: 0.25 }
    )
    revealEls.forEach((el) => io.observe(el))

    let foldRaf = 0
    const wraps = Array.from(root.querySelectorAll<HTMLElement>(".fold-wrap"))

    const updateFoldAndParallax = () => {
      foldRaf = 0
      const vh = window.innerHeight || 900
      const isMobile = window.innerWidth < 768

      if (!wheelActive) {
        currentY = window.scrollY
        targetY = window.scrollY
      }

      let currentSceneIdx = 0

      for (let i = 0; i < wraps.length; i++) {
        const wrap = wraps[i]
        const rect = wrap.getBoundingClientRect()
        const sheet = wrap.querySelector<HTMLElement>(".fold-sheet")
        const shade = wrap.querySelector<HTMLElement>(".fold-shade")

        if (rect.top <= vh * 0.42) {
          currentSceneIdx = i
        }

        if (!reduced && sheet) {
          const skipTall = isMobile && sheet.classList.contains("fold-tall")
          if (skipTall || i === wraps.length - 1) {
            sheet.style.transform = ""
            if (shade) shade.style.opacity = "0"
          } else {
            // How far past top of viewport this fold-wrap has scrolled while next sheet rises
            const scrolledPast = Math.max(0, -rect.top)
            const range = Math.max(1, rect.height - vh * 0.1)
            const progress = Math.max(0, Math.min(1, scrolledPast / (range + vh * 0.65)))
            const scale = 1 - progress * 0.055
            const rotX = progress * 4.5
            const ty = -progress * 26
            sheet.style.transform = `perspective(1200px) translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg)`
            if (shade) {
              shade.style.opacity = (progress * 0.72).toFixed(3)
            }
          }
        }

        // Depth parallax layers inside visible wraps
        if (!reduced && rect.bottom > -200 && rect.top < vh + 200) {
          const layers = wrap.querySelectorAll<HTMLElement>(".p-layer")
          const relCenter = rect.top + rect.height * 0.5 - vh * 0.5
          for (let j = 0; j < layers.length; j++) {
            const layer = layers[j]
            const depth = Number(layer.dataset.depth || "-0.15")
            const offset = Math.max(-140, Math.min(140, relCenter * depth))
            layer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`
          }
        }
      }

      if (currentSceneIdx !== activeIdxRef.current) {
        activeIdxRef.current = currentSceneIdx
        setActiveIdx(currentSceneIdx)
      }
    }

    const scheduleUpdate = () => {
      if (!foldRaf) {
        foldRaf = window.requestAnimationFrame(updateFoldAndParallax)
      }
    }

    updateFoldAndParallax()
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate, { passive: true })

    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      io.disconnect()
      if (wheelRaf) window.cancelAnimationFrame(wheelRaf)
      if (foldRaf) window.cancelAnimationFrame(foldRaf)
    }
  }, [])

  const activeScene = LANDING_SCENES[activeIdx] ?? LANDING_SCENES[0]

  return (
    <div
      ref={rootRef}
      className="fl-landing selection:bg-primary selection:text-primary-foreground"
    >
      {/* Ultra-Clean Floating Header */}
      <header className="fixed top-0 inset-x-0 z-[110] pointer-events-none px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <a
            href="#s-01"
            onClick={(e) => {
              e.preventDefault()
              swiftJumpTo("s-01")
            }}
            className="pointer-events-auto inline-flex items-center gap-2.5 bg-background/95 backdrop-blur-sm ink-frame-sm px-3 py-1.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <span
              className="w-5 h-5 bg-foreground text-background flex items-center justify-center rounded-[2px] ink-boil"
              aria-hidden="true"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                aria-hidden="true"
              >
                <path d="M5 4h14M5 12h10M5 4v16" />
              </svg>
            </span>
            <span className="font-mono font-bold text-xs tracking-[0.2em] text-foreground">FINALIST</span>
          </a>

          <div className="pointer-events-auto flex items-center gap-2">
            <div
              className={`hidden md:flex items-center gap-2 bg-foreground text-background border-2 px-3 py-1.5 rounded-sm font-mono text-[10px] tracking-[0.16em] uppercase ${
                activeScene.inverted ? "border-background/80" : "border-frame"
              }`}
            >
              <span id="tempo-dot" className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
              <span id="tempo-readout">{activeScene.label}</span>
            </div>

            <button
              id="boil-toggle"
              type="button"
              onClick={toggleBoil}
              aria-pressed={boilToggleOn}
              title={twitchActionLabel}
              aria-label={twitchActionLabel}
              className="inline-flex items-center gap-1.5 bg-background/95 backdrop-blur-sm text-foreground hover:bg-secondary border-2 border-frame px-2.5 py-1.5 rounded-sm font-mono text-[10px] sm:text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <span
                id="boil-dot"
                aria-hidden="true"
                className={`w-2 h-2 rounded-full border border-frame shrink-0 ${
                  effectiveBoilActive ? "bg-primary" : "bg-transparent"
                }`}
              />
              <span id="boil-label">{`TWITCH: ${twitchStatusText}`}</span>
            </button>

            <button
              id="header-launch-btn"
              type="button"
              onClick={() => {
                if (document.activeElement instanceof HTMLElement) {
                  lastFocusedRef.current = document.activeElement
                }
                setModalOpen(true)
              }}
              className={`font-mono text-[10px] sm:text-xs font-bold tracking-[0.14em] uppercase px-3.5 py-1.5 rounded-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                activeScene.inverted
                  ? "ink-btn-inverted focus-visible:outline-background"
                  : "ink-btn bg-foreground text-background focus-visible:outline-foreground"
              }`}
            >
              Launch
            </button>
          </div>
        </div>
      </header>

      {/* Right-Edge Progression Rail (01 -> 09) */}
      <aside
        className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-[105] hidden sm:flex flex-col items-center gap-2.5 pointer-events-auto"
        aria-label="Scene progression"
      >
        {LANDING_SCENES.map((scene) => {
          const isCurrent = activeIdx === scene.idx
          return (
            <a
              key={scene.id}
              id={`rail-${scene.id}`}
              href={`#${scene.id}`}
              data-rail={scene.idx}
              title={scene.railTitle}
              aria-label={scene.railTitle}
              aria-current={isCurrent ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault()
                swiftJumpTo(scene.id)
              }}
              className={`rail-dot w-2 h-2 rounded-full border border-frame transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                isCurrent ? "is-active bg-primary" : "bg-background/85"
              }`}
            />
          )
        })}
      </aside>

      {children}

      {/* Hard-Ink Launch Modal */}
      {modalOpen && (
        <div
          id="launch-modal"
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="launch-modal-title"
          tabIndex={-1}
          className="fl-modal-backdrop fixed inset-0 z-[130] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="ink-frame tex-paper w-full max-w-lg p-6 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-frame">
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
                  {"//"} LAUNCH WORKSPACE
                </p>
                <h2
                  id="launch-modal-title"
                  className="font-serif font-black text-2xl sm:text-3xl text-foreground mt-1"
                >
                  Pick a starting deck.
                </h2>
              </div>
              <button
                id="launch-modal-close"
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close launch dialog"
                className="ink-btn bg-background text-foreground font-mono text-xs font-bold px-2.5 py-1 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground shrink-0"
              >
                ESC
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <Link
                id="modal-open-library"
                href="/subjects"
                onClick={() => setModalOpen(false)}
                className="ink-btn-gold w-full flex items-center justify-between gap-3 px-4 py-3 font-mono text-xs font-bold tracking-[0.12em] uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span>Open Subject Library &amp; Importer</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                id="modal-open-sysprog"
                href="/?subject=system-programming"
                onClick={() => setModalOpen(false)}
                className="ink-btn w-full flex items-center justify-between gap-3 bg-background text-foreground px-4 py-3 font-mono text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span>System Programming</span>
                <span className="text-muted-foreground shrink-0">200 Qs · Diagrams</span>
              </Link>

              <Link
                id="modal-open-robotics"
                href="/?subject=robotics-engineering"
                onClick={() => setModalOpen(false)}
                className="ink-btn w-full flex items-center justify-between gap-3 bg-background text-foreground px-4 py-3 font-mono text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span>Robotics Engineering</span>
                <span className="text-muted-foreground shrink-0">160 Qs · Math &amp; Proofs</span>
              </Link>

              <Link
                id="modal-open-arabic"
                href="/?subject=feasibility-study"
                onClick={() => setModalOpen(false)}
                className="ink-btn w-full flex items-center justify-between gap-3 bg-background text-foreground px-4 py-3 font-mono text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span>Economic Feasibility (Arabic RTL)</span>
                <span className="text-muted-foreground shrink-0">20 Qs · 30 Cards</span>
              </Link>
            </div>

            <div className="mt-5 pt-4 border-t border-frame/20 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
              <span>PRIVATE ON YOUR DEVICE · NO SIGN-UP</span>
              <Link
                href="/guide"
                onClick={() => setModalOpen(false)}
                className="underline text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Read Guide →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
