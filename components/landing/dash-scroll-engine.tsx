"use client"

import React, { useEffect, useRef, useState } from "react"
import { DASH_CHAPTERS } from "./landing-data"

let activeDashCancel: (() => void) | null = null

/**
 * Swift "dash" scroll: snappy 250ms quintic ease-out impulse instead of slow syrupy scroll.
 */
export function dashScrollToTarget(targetId: string) {
  if (typeof window === "undefined") return
  const el = document.getElementById(targetId)
  if (!el) return

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const offset = targetId === "hero" ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64)

  if (reduced) {
    window.scrollTo(0, offset)
    return
  }

  if (activeDashCancel) {
    activeDashCancel()
    activeDashCancel = null
  }

  const startY = window.scrollY
  const delta = offset - startY
  if (Math.abs(delta) < 2) return

  const duration = Math.min(310, Math.max(190, Math.abs(delta) * 0.085))
  const startTime = performance.now()
  let rafId = 0

  const root = document.querySelector<HTMLElement>(".fl-landing")

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration)
    // Quintic ease-out: instant explosive dash takeoff, crisp brake into position
    const eased = 1 - Math.pow(1 - t, 5)
    window.scrollTo(0, startY + delta * eased)

    if (root) {
      const impulse = (1 - t) * (delta > 0 ? 1 : -1)
      root.style.setProperty("--dash-v", impulse.toFixed(3))
    }

    if (t < 1) {
      rafId = window.requestAnimationFrame(step)
    } else {
      if (root) root.style.setProperty("--dash-v", "0")
      activeDashCancel = null
    }
  }

  activeDashCancel = () => {
    window.cancelAnimationFrame(rafId)
    if (root) root.style.setProperty("--dash-v", "0")
  }

  rafId = window.requestAnimationFrame(step)
}

export function DashScrollEngine() {
  const [activeChapter, setActiveChapter] = useState<string>("hero")
  const activeChapterRef = useRef<string>("hero")

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".fl-landing")
    if (!root) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const isCoarse = window.matchMedia("(pointer: coarse)").matches

    // ── 1. Swift Dash Wheel Engine (desktop fine-pointer only) ──────────
    let targetY = window.scrollY
    let currentY = window.scrollY
    let wheelRaf = 0
    let wheelActive = false
    let lastVelocity = 0

    const runWheelDash = () => {
      const diff = targetY - currentY
      // Fast exponential settle (0.38): crisp athletic dash, zero sluggish drag
      currentY += diff * 0.38
      const normV = Math.max(-1, Math.min(1, diff / 260))
      lastVelocity = normV
      root.style.setProperty("--dash-v", normV.toFixed(3))
      root.classList.toggle("is-dashing", Math.abs(normV) > 0.04)

      if (Math.abs(diff) > 0.75) {
        window.scrollTo(0, currentY)
        wheelRaf = window.requestAnimationFrame(runWheelDash)
      } else {
        window.scrollTo(0, targetY)
        currentY = targetY
        wheelActive = false
        lastVelocity = 0
        root.style.setProperty("--dash-v", "0")
        root.classList.remove("is-dashing")
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (reducedMotion || isCoarse || e.ctrlKey || e.metaKey) return
      // Allow horizontal table scroll containers to behave natively
      const targetEl = e.target as HTMLElement | null
      if (targetEl?.closest(".fl-table-scroll") && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return
      }

      if (activeDashCancel) {
        activeDashCancel()
        activeDashCancel = null
      }

      e.preventDefault()
      if (!wheelActive) {
        currentY = window.scrollY
        targetY = window.scrollY
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      // Normalize line/page wheel modes and apply brisk 1.28x dash velocity multiplier
      let dy = e.deltaY
      if (e.deltaMode === 1) dy *= 34
      else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85

      targetY = Math.max(0, Math.min(maxScroll, targetY + dy * 1.28))

      if (!wheelActive) {
        wheelActive = true
        wheelRaf = window.requestAnimationFrame(runWheelDash)
      }
    }

    if (!reducedMotion && !isCoarse) {
      window.addEventListener("wheel", onWheel, { passive: false })
    }

    // ── 2. Multi-Layer GPU Parallax & Pinned Header Sync ────────────────
    let parallaxRaf = 0

    const updateParallax = () => {
      parallaxRaf = 0
      const scrollY = window.scrollY
      const vh = window.innerHeight || 900

      // Sync target when native scrollbar or keyboard moves page
      if (!wheelActive) {
        currentY = scrollY
        targetY = scrollY
      }

      // Hero progress (0..1 across first viewport)
      const heroEl = document.getElementById("hero")
      const heroH = heroEl ? Math.max(vh, heroEl.offsetHeight) : vh
      const heroP = Math.max(0, Math.min(1, scrollY / (heroH * 0.85)))
      root.style.setProperty("--hero-p", heroP.toFixed(4))

      // Flip header to archival paper once hero clears
      const shouldPin = scrollY > Math.max(180, heroH - 120)
      if (root.dataset.navPinned !== String(shouldPin)) {
        root.dataset.navPinned = String(shouldPin)
      }

      // Parallax all [data-parallax-img] frames
      if (!reducedMotion) {
        const frames = root.querySelectorAll<HTMLElement>("[data-parallax-frame]")
        const vBoost = lastVelocity * 10
        for (let i = 0; i < frames.length; i++) {
          const frame = frames[i]
          const rect = frame.getBoundingClientRect()
          if (rect.bottom < -120 || rect.top > vh + 120) continue
          const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh
          const speed = Number(frame.dataset.parallaxSpeed || "46")
          const py = Math.max(-56, Math.min(56, centerOffset * speed + vBoost))
          frame.style.setProperty("--py", `${py.toFixed(1)}px`)
        }
      }

      // Update active Dash Chapter indicator
      let currentId = "hero"
      for (let i = 0; i < DASH_CHAPTERS.length; i++) {
        const ch = DASH_CHAPTERS[i]
        const sec = document.getElementById(ch.id)
        if (!sec) continue
        const top = sec.getBoundingClientRect().top
        if (top <= vh * 0.38) {
          currentId = ch.id
        }
      }
      if (currentId !== activeChapterRef.current) {
        activeChapterRef.current = currentId
        setActiveChapter(currentId)
      }
      const isDarkBand = currentId === "hero" || currentId === "workspace"
      const nextSurface = isDarkBand ? "dark" : "light"
      if (root.dataset.surface !== nextSurface) {
        root.dataset.surface = nextSurface
      }
    }

    const scheduleParallax = () => {
      if (!parallaxRaf) {
        parallaxRaf = window.requestAnimationFrame(updateParallax)
      }
    }

    updateParallax()
    window.addEventListener("scroll", scheduleParallax, { passive: true })
    window.addEventListener("resize", scheduleParallax, { passive: true })

    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("scroll", scheduleParallax)
      window.removeEventListener("resize", scheduleParallax)
      if (wheelRaf) window.cancelAnimationFrame(wheelRaf)
      if (parallaxRaf) window.cancelAnimationFrame(parallaxRaf)
      if (activeDashCancel) {
        activeDashCancel()
        activeDashCancel = null
      }
    }
  }, [])

  return (
    <>
      {/* Razor-thin viewport perimeter dash-velocity light rails */}
      <div className="fl-dash-frame" aria-hidden="true">
        <span className="fl-dash-rail fl-dash-rail-left" />
        <span className="fl-dash-rail fl-dash-rail-right" />
      </div>

      {/* Discreet desktop right-edge Dash Rail for instant 240ms chapter dashes */}
      <nav className="fl-dash-nav" aria-label="Quick section dash">
        {DASH_CHAPTERS.map((chapter) => {
          const isCurrent = activeChapter === chapter.id
          return (
            <button
              key={chapter.id}
              id={`dash-rail-${chapter.id}`}
              type="button"
              onClick={() => dashScrollToTarget(chapter.id)}
              aria-label={`Dash to ${chapter.label}`}
              aria-current={isCurrent ? "true" : undefined}
              className={`fl-dash-dot fl-focus-ring ${isCurrent ? "is-active" : ""}`}
            >
              <span className="fl-dash-dot-label">{chapter.label}</span>
              <span className="fl-dash-dot-bar" aria-hidden="true" />
            </button>
          )
        })}
      </nav>
    </>
  )
}
