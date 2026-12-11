"use client"

import React, { useEffect, useRef, useState, useCallback } from "react"
import Link from "next/link"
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
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [boilOn, setBoilOn] = useState(true)
  const [boilFrame, setBoilFrame] = useState(0)
  const [activeIdx, setActiveIdx] = useState(0)
  const [tempoMs, setTempoMs] = useState(LANDING_SCENES[0].tempo)
  const [modalOpen, setModalOpen] = useState(false)

  const activeIdxRef = useRef(0)

  // Listen for Launch modal open trigger
  useEffect(() => {
    const onOpen = () => setModalOpen(true)
    window.addEventListener("finalist:open-launch", onOpen)
    return () => window.removeEventListener("finalist:open-launch", onOpen)
  }, [])

  // Close Launch modal on Escape
  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [modalOpen])

  // 1. Dynamic SVG Ink-Boil Frame Ticker
  useEffect(() => {
    if (!boilOn) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const timer = window.setInterval(() => {
      setBoilFrame((prev) => (prev + 1) % 3)
    }, tempoMs)

    return () => window.clearInterval(timer)
  }, [boilOn, tempoMs])

  // 2. Procedural Film Scratch & Ink Dust Canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const isCoarse = window.matchMedia("(pointer: coarse)").matches
    const dpr = isCoarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.25)

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize, { passive: true })

    if (!boilOn || reduced) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      return () => window.removeEventListener("resize", resize)
    }

    let rafId = 0
    let lastTick = 0

    const drawFrame = (now: number) => {
      if (now - lastTick >= 95) {
        lastTick = now
        const w = window.innerWidth
        const h = window.innerHeight
        ctx.clearRect(0, 0, w, h)

        // Subtle vertical analog scratches
        ctx.strokeStyle = "rgba(13, 13, 12, 0.22)"
        ctx.lineWidth = 0.8
        const scratchCount = isCoarse ? 1 : 2
        for (let i = 0; i < scratchCount; i++) {
          if (Math.random() > 0.45) {
            const x = Math.random() * w
            const y1 = Math.random() * h * 0.55
            const y2 = y1 + 40 + Math.random() * 140
            ctx.beginPath()
            ctx.moveTo(x, y1)
            ctx.lineTo(x + (Math.random() - 0.5) * 1.6, y2)
            ctx.stroke()
          }
        }

        // Ink dust specks
        const specks = isCoarse ? 5 : 11
        for (let i = 0; i < specks; i++) {
          const sx = Math.random() * w
          const sy = Math.random() * h
          const r = 0.6 + Math.random() * 1.1
          ctx.fillStyle = Math.random() > 0.82 ? "rgba(229, 169, 0, 0.4)" : "rgba(13, 13, 12, 0.28)"
          ctx.beginPath()
          ctx.arc(sx, sy, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      rafId = window.requestAnimationFrame(drawFrame)
    }

    rafId = window.requestAnimationFrame(drawFrame)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
    }
  }, [boilOn])

  // 3. 3D Parallax Cardstock Folding + Scene Tracking + Draw-Path Observer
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
        const sceneMeta = LANDING_SCENES[currentSceneIdx]
        if (sceneMeta) {
          setTempoMs(sceneMeta.tempo)
        }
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

  const handleToggleBoil = useCallback(() => {
    setBoilOn((prev) => !prev)
  }, [])

  const activeScene = LANDING_SCENES[activeIdx] ?? LANDING_SCENES[0]

  return (
    <div
      ref={rootRef}
      className="fl-landing selection:bg-gold selection:text-ink"
      data-boil={boilOn ? "on" : "off"}
      data-boil-frame={String(boilFrame)}
    >
      {/* SVG Displacement Filter Bank */}
      <svg width="0" height="0" className="fixed pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="ink-boil-0" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="ink-boil-1" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="19" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="ink-boil-2" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="47" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.9" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          <filter id="ink-twitch-0" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.042" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4.0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="ink-twitch-1" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.042" numOctaves="3" seed="31" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="ink-twitch-2" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.042" numOctaves="3" seed="83" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Procedural Film Scratch & Ink Dust Canvas */}
      <canvas ref={canvasRef} id="scratch-canvas" aria-hidden="true" />

      {/* Ultra-Clean Floating Header */}
      <header className="fixed top-0 inset-x-0 z-[110] pointer-events-none px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <a
            href="#s-01"
            onClick={(e) => {
              e.preventDefault()
              swiftJumpTo("s-01")
            }}
            className="pointer-events-auto inline-flex items-center gap-2.5 fl-bg-paper/95 backdrop-blur-sm border-2 fl-border-ink px-3 py-1.5 rounded-sm shadow-[3px_3px_0_#0D0D0C] fl-focus-ring"
            style={{ backgroundColor: "rgba(244, 241, 232, 0.95)" }}
          >
            <span className="w-5 h-5 fl-bg-ink fl-text-gold flex items-center justify-center rounded-[2px] ink-boil">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                <path d="M5 4h14M5 12h10M5 4v16" />
              </svg>
            </span>
            <span className="font-mono font-bold text-xs tracking-[0.2em] fl-text-ink">FINALIST</span>
          </a>

          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 fl-bg-ink fl-text-paper border-2 fl-border-ink px-3 py-1.5 rounded-sm font-mono text-[10px] tracking-[0.16em] uppercase">
              <span id="tempo-dot" className="w-2 h-2 rounded-full fl-bg-gold" />
              <span id="tempo-readout">{activeScene.label}</span>
            </div>

            <button
              id="boil-toggle"
              type="button"
              onClick={handleToggleBoil}
              className="inline-flex items-center gap-1.5 border-2 fl-border-ink px-2.5 py-1.5 rounded-sm font-mono text-[10px] sm:text-[11px] font-bold tracking-wider uppercase transition-colors fl-focus-ring cursor-pointer"
              style={{ backgroundColor: "rgba(244, 241, 232, 0.95)", color: "var(--ink)" }}
            >
              <span
                id="boil-dot"
                className="w-2 h-2 rounded-full border fl-border-ink"
                style={{ backgroundColor: boilOn ? "var(--accent)" : "transparent" }}
              />
              <span id="boil-label">{boilOn ? "TWITCH: ON" : "TWITCH: OFF"}</span>
            </button>

            <button
              id="header-launch-btn"
              type="button"
              onClick={() => setModalOpen(true)}
              className="ink-btn fl-bg-ink fl-text-paper font-mono text-[10px] sm:text-xs font-bold tracking-[0.14em] uppercase px-3.5 py-1.5 rounded-sm fl-focus-ring"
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
              className={`rail-dot w-2 h-2 rounded-full border fl-border-ink transition-all fl-focus-ring ${
                isCurrent ? "is-active" : ""
              }`}
              style={{
                backgroundColor: isCurrent ? "var(--accent)" : "rgba(244, 241, 232, 0.82)",
              }}
            />
          )
        })}
      </aside>

      {children}

      {/* Hard-Ink Launch Modal */}
      {modalOpen && (
        <div
          id="launch-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="launch-modal-title"
          className="fixed inset-0 z-[130] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(13, 13, 12, 0.78)" }}
          onClick={() => setModalOpen(false)}
        >
          <div
            className="ink-frame tex-paper w-full max-w-lg p-6 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 fl-border-ink">
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase fl-text-ink-muted">
                  {"//"} LAUNCH WORKSPACE
                </p>
                <h2
                  id="launch-modal-title"
                  className="font-serif font-black text-2xl sm:text-3xl fl-text-ink mt-1"
                >
                  Pick a starting deck.
                </h2>
              </div>
              <button
                id="launch-modal-close"
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close launch dialog"
                className="ink-btn fl-bg-paper fl-text-ink font-mono text-xs font-bold px-2.5 py-1"
              >
                ESC
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <Link
                id="modal-open-library"
                href="/subjects"
                onClick={() => setModalOpen(false)}
                className="ink-btn-gold w-full flex items-center justify-between px-4 py-3 font-mono text-xs font-bold tracking-[0.12em] uppercase"
              >
                <span>Open Subject Library &amp; Importer</span>
                <span>→</span>
              </Link>

              <Link
                id="modal-open-sysprog"
                href="/?subject=system-programming"
                onClick={() => setModalOpen(false)}
                className="ink-btn w-full flex items-center justify-between fl-bg-paper fl-text-ink px-4 py-3 font-mono text-xs font-semibold"
              >
                <span>System Programming</span>
                <span className="fl-text-ink-muted">200 Qs · Diagrams</span>
              </Link>

              <Link
                id="modal-open-robotics"
                href="/?subject=robotics-engineering"
                onClick={() => setModalOpen(false)}
                className="ink-btn w-full flex items-center justify-between fl-bg-paper fl-text-ink px-4 py-3 font-mono text-xs font-semibold"
              >
                <span>Robotics Engineering</span>
                <span className="fl-text-ink-muted">160 Qs · KaTeX</span>
              </Link>

              <Link
                id="modal-open-arabic"
                href="/?subject=feasibility-study"
                onClick={() => setModalOpen(false)}
                className="ink-btn w-full flex items-center justify-between fl-bg-paper fl-text-ink px-4 py-3 font-mono text-xs font-semibold"
              >
                <span>Economic Feasibility (Arabic RTL)</span>
                <span className="fl-text-ink-muted">20 Qs · 30 Cards</span>
              </Link>
            </div>

            <div className="mt-5 pt-4 border-t border-black/20 flex items-center justify-between font-mono text-[11px] fl-text-ink-muted">
              <span>LOCAL-FIRST · NO SIGN-UP REQUIRED</span>
              <Link href="/guide" onClick={() => setModalOpen(false)} className="underline fl-text-ink">
                Read Guide →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
