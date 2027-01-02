'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { GraphicsPresetId, GraphicsSettings } from './graphics-types'
import {
  GRAPHICS_PRESETS,
  GRAPHICS_STORAGE_KEY,
  TEMPO_MS,
  getDefaultGraphicsSettings,
  resolveBoilActive,
  sanitizeGraphicsSettings,
} from './graphics-presets'

export interface GraphicsContextValue {
  settings: GraphicsSettings
  updateSettings: (patch: Partial<GraphicsSettings>) => void
  applyPreset: (presetId: GraphicsPresetId) => void
  resetDefaults: () => void
  toggleBoil: () => void
  quizActive: boolean
  setQuizActive: (active: boolean) => void
  boilFrame: 0 | 1 | 2
  prefersReducedMotion: boolean
}

const GraphicsContext = createContext<GraphicsContextValue | null>(null)

function persistGraphicsSettings(settings: GraphicsSettings) {
  try {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage write errors (private browsing or quota exceeded)
  }
}

function syncGraphicsAttributesToDom(
  settings: GraphicsSettings,
  boilFrame: 0 | 1 | 2,
  quizActive: boolean,
  prefersReducedMotion: boolean
) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const boilActive = resolveBoilActive(settings, prefersReducedMotion)

  root.setAttribute('data-boil', boilActive ? 'on' : 'off')
  root.setAttribute('data-boil-tier', settings.boilTier)
  root.setAttribute('data-boil-frame', String(boilFrame))
  root.setAttribute('data-texture', settings.paperTexture ? 'on' : 'off')
  root.setAttribute('data-shadows', settings.hardShadows ? 'on' : 'off')
  root.setAttribute('data-press', settings.pressPhysics ? 'on' : 'off')
  root.setAttribute('data-motion', !prefersReducedMotion && settings.smoothMotion ? 'on' : 'off')
  root.setAttribute('data-quiz-active', quizActive ? 'true' : 'false')
}

export function GraphicsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<GraphicsSettings>(() =>
    getDefaultGraphicsSettings(false)
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [quizActive, setQuizActiveState] = useState(false)
  const [boilFrame, setBoilFrame] = useState<0 | 1 | 2>(0)

  const hasUserOverrideRef = useRef(false)
  const shouldPersistRef = useRef(false)

  // Hydrate reduced-motion preference & persisted settings once on mount (never writes back)
  useEffect(() => {
    const canMatchMedia =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    const mql = canMatchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
    const reduced = mql ? mql.matches : false
    setPrefersReducedMotion(reduced)

    const fallback = getDefaultGraphicsSettings(reduced)
    let initialSettings = fallback

    try {
      const saved = localStorage.getItem(GRAPHICS_STORAGE_KEY)
      if (saved !== null) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          initialSettings = sanitizeGraphicsSettings(parsed, fallback)
          hasUserOverrideRef.current = true
        }
      }
    } catch {
      initialSettings = fallback
      hasUserOverrideRef.current = false
    }

    setSettings(initialSettings)

    if (!mql) return

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
      if (!hasUserOverrideRef.current) {
        setSettings(getDefaultGraphicsSettings(event.matches))
      }
    }

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handleChange)
      return () => mql.removeEventListener('change', handleChange)
    }

    // Legacy Safari fallback
    mql.addListener(handleChange)
    return () => mql.removeListener(handleChange)
  }, [])

  // Persist strictly after explicit user mutations (never on initial mount/hydration)
  useEffect(() => {
    if (!shouldPersistRef.current) return
    shouldPersistRef.current = false
    persistGraphicsSettings(settings)
  }, [settings])

  // Sync HTML data attributes for CSS engine & inspection
  useEffect(() => {
    syncGraphicsAttributesToDom(settings, boilFrame, quizActive, prefersReducedMotion)
  }, [settings, boilFrame, quizActive, prefersReducedMotion])

  // Drive SVG displacement filter frame ticker when active
  useEffect(() => {
    if (!resolveBoilActive(settings, prefersReducedMotion)) {
      setBoilFrame(0)
      return
    }

    const timer = window.setInterval(() => {
      setBoilFrame((prev) => ((prev + 1) % 3) as 0 | 1 | 2)
    }, TEMPO_MS[settings.boilTempo])

    return () => window.clearInterval(timer)
  }, [settings.boilEnabled, settings.boilTier, settings.boilTempo, prefersReducedMotion])

  const updateSettings = useCallback((patch: Partial<GraphicsSettings>) => {
    hasUserOverrideRef.current = true
    shouldPersistRef.current = true
    setSettings((prev) => sanitizeGraphicsSettings({ ...prev, ...patch }, prev))
  }, [])

  const applyPreset = useCallback((presetId: GraphicsPresetId) => {
    const preset = GRAPHICS_PRESETS[presetId]
    if (!preset) return
    hasUserOverrideRef.current = true
    shouldPersistRef.current = true
    setSettings({ ...preset })
  }, [])

  const resetDefaults = useCallback(() => {
    hasUserOverrideRef.current = false
    shouldPersistRef.current = false
    try {
      localStorage.removeItem(GRAPHICS_STORAGE_KEY)
    } catch {
      // Ignore storage removal errors
    }
    setSettings(getDefaultGraphicsSettings(prefersReducedMotion))
  }, [prefersReducedMotion])

  const toggleBoil = useCallback(() => {
    hasUserOverrideRef.current = true
    shouldPersistRef.current = true
    setSettings((prev) => {
      const currentlyActive = prev.boilEnabled && prev.boilTier !== 'static'
      if (currentlyActive) {
        return { ...prev, boilEnabled: false }
      }
      return {
        ...prev,
        boilEnabled: true,
        boilTier: prev.boilTier === 'static' ? 'subtle' : prev.boilTier,
      }
    })
  }, [])

  const setQuizActive = useCallback((active: boolean) => {
    setQuizActiveState(Boolean(active))
  }, [])

  const contextValue = useMemo<GraphicsContextValue>(
    () => ({
      settings,
      updateSettings,
      applyPreset,
      resetDefaults,
      toggleBoil,
      quizActive,
      setQuizActive,
      boilFrame,
      prefersReducedMotion,
    }),
    [
      settings,
      updateSettings,
      applyPreset,
      resetDefaults,
      toggleBoil,
      quizActive,
      setQuizActive,
      boilFrame,
      prefersReducedMotion,
    ]
  )

  return <GraphicsContext.Provider value={contextValue}>{children}</GraphicsContext.Provider>
}

export function useGraphics(): GraphicsContextValue {
  const ctx = useContext(GraphicsContext)
  if (!ctx) {
    return {
      settings: getDefaultGraphicsSettings(false),
      updateSettings: () => {},
      applyPreset: () => {},
      resetDefaults: () => {},
      toggleBoil: () => {},
      quizActive: false,
      setQuizActive: () => {},
      boilFrame: 0,
      prefersReducedMotion: false,
    }
  }
  return ctx
}
