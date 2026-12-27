'use client'

import React, { useEffect, useRef, useState } from 'react'
import { TEMPO_MS, shouldRunScratchCanvas } from '@/lib/graphics/graphics-presets'
import { useGraphics } from '@/lib/graphics/graphics-context'

interface ScratchPalette {
  scratchStroke: string
  inkDust: string
  accentDust: string
}

function readScratchPaletteFromDom(): { mode: 'light' | 'dark'; palette: ScratchPalette } {
  const root = document.documentElement
  const mode: 'light' | 'dark' = root.getAttribute('data-theme-mode') === 'dark' ? 'dark' : 'light'
  const styles = getComputedStyle(root)
  const fgRaw = styles.getPropertyValue('--foreground').trim()
  const primaryRaw = styles.getPropertyValue('--primary').trim()
  const fallbackColor = styles.color
  const isDark = mode === 'dark'

  const scratchStroke = fgRaw ? `hsl(${fgRaw} / ${isDark ? 0.14 : 0.22})` : fallbackColor
  const inkDust = fgRaw ? `hsl(${fgRaw} / ${isDark ? 0.18 : 0.28})` : fallbackColor
  const accentDust = primaryRaw ? `hsl(${primaryRaw} / ${isDark ? 0.28 : 0.4})` : inkDust

  return {
    mode,
    palette: { scratchStroke, inkDust, accentDust },
  }
}

function getScratchDensity(tempo: keyof typeof TEMPO_MS, isCoarse: boolean) {
  if (tempo === 'cram') {
    return {
      specks: isCoarse ? 17 : 34,
      scratchThreshold: 0.25,
      scratchCount: isCoarse ? 1 : 2,
    }
  }
  return {
    specks: isCoarse ? 9 : 18,
    scratchThreshold: 0.55,
    scratchCount: isCoarse ? 1 : 2,
  }
}

export function InkAtmosphereLayer() {
  const { settings, prefersReducedMotion, quizActive } = useGraphics()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paletteRef = useRef<ScratchPalette | null>(null)
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light')

  // Observe active theme mode and update cached canvas ink colors without per-frame style lookups
  useEffect(() => {
    if (typeof document === 'undefined') return

    const syncThemePalette = () => {
      const { mode, palette } = readScratchPaletteFromDom()
      paletteRef.current = palette
      setThemeMode(mode)
    }

    syncThemePalette()

    const observer = new MutationObserver(syncThemePalette)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme-mode', 'data-theme-id'],
    })

    return () => observer.disconnect()
  }, [])

  // Procedural analog film-scratch & ink-dust canvas with strict pause/unmount cleanup
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const clearCanvas = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    const active = shouldRunScratchCanvas(settings, prefersReducedMotion, quizActive)
    if (!active) {
      clearCanvas()
      return
    }

    const isCoarse =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)').matches
        : false
    const dpr = isCoarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.25)

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    if (!paletteRef.current) {
      paletteRef.current = readScratchPaletteFromDom().palette
    }

    const frameInterval = TEMPO_MS[settings.boilTempo]
    const { specks, scratchThreshold, scratchCount } = getScratchDensity(
      settings.boilTempo,
      isCoarse
    )

    let rafId = 0
    let lastTick = 0

    const drawFrame = (now: number) => {
      if (now - lastTick >= frameInterval) {
        lastTick = now
        const w = window.innerWidth
        const h = window.innerHeight
        const palette = paletteRef.current ?? readScratchPaletteFromDom().palette
        ctx.clearRect(0, 0, w, h)

        // Subtle vertical analog scratches
        ctx.strokeStyle = palette.scratchStroke
        ctx.lineWidth = 0.8
        for (let i = 0; i < scratchCount; i++) {
          if (Math.random() > scratchThreshold) {
            const x = Math.random() * w
            const y1 = Math.random() * h * 0.55
            const y2 = y1 + 40 + Math.random() * 140
            ctx.beginPath()
            ctx.moveTo(x, y1)
            ctx.lineTo(x + (Math.random() - 0.5) * 1.6, y2)
            ctx.stroke()
          }
        }

        // Ink & highlighter dust specks
        for (let i = 0; i < specks; i++) {
          const sx = Math.random() * w
          const sy = Math.random() * h
          const r = 0.6 + Math.random() * 1.1
          ctx.fillStyle = Math.random() > 0.82 ? palette.accentDust : palette.inkDust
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
      window.removeEventListener('resize', resize)
      clearCanvas()
    }
  }, [
    settings.boilEnabled,
    settings.boilTier,
    settings.boilTempo,
    settings.scratchCanvas,
    settings.pauseCanvasDuringQuiz,
    prefersReducedMotion,
    quizActive,
  ])

  return (
    <>
      <svg
        width="0"
        height="0"
        className="fixed pointer-events-none ink-filter-bank"
        aria-hidden="true"
      >
        <defs>
          {/* Tier 1: .ink-boil (scale 1.9-2.5) */}
          <filter id="ink-boil-0" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.026"
              numOctaves="2"
              seed="3"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="2.0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="ink-boil-1" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.026"
              numOctaves="2"
              seed="19"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="2.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="ink-boil-2" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.026"
              numOctaves="2"
              seed="47"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="1.9"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Tier 2: .ink-boil-twitch (scale 3.6-4.8) */}
          <filter id="ink-twitch-0" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.042"
              numOctaves="3"
              seed="7"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="4.0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="ink-twitch-1" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.042"
              numOctaves="3"
              seed="31"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="4.8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="ink-twitch-2" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.042"
              numOctaves="3"
              seed="83"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="3.6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <canvas
        ref={canvasRef}
        id="scratch-canvas"
        aria-hidden="true"
        className={`fixed inset-0 h-full w-full pointer-events-none z-[70] opacity-40 ${
          themeMode === 'dark' ? 'mix-blend-screen' : 'mix-blend-multiply'
        }`}
      />
    </>
  )
}
