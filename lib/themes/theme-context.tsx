'use client'

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react'
import type { ColorThemeSpec } from './theme-types'
import {
  COLOR_THEMES,
  DEFAULT_THEME_ID,
  getThemeById,
  resolveThemeId,
  toggleThemeMode,
} from './theme-registry'

const STORAGE_KEY = 'mold_v2_color_theme'

interface ColorThemeContextValue {
  activeTheme: ColorThemeSpec
  activeThemeId: string
  themeMode: 'dark' | 'light'
  setThemeId: (themeId: string) => void
  toggleMode: () => void
  availableThemes: ColorThemeSpec[]
}

const ColorThemeContext = createContext<ColorThemeContextValue | null>(null)

function applyThemeTokensToDom(theme: ColorThemeSpec) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const { tokens, mode } = theme

  root.style.colorScheme = mode
  root.setAttribute('data-theme-mode', mode)
  root.setAttribute('data-theme-id', theme.id)

  root.style.setProperty('--background', tokens.background)
  root.style.setProperty('--foreground', tokens.foreground)
  root.style.setProperty('--card', tokens.card)
  root.style.setProperty('--card-foreground', tokens.cardForeground)
  root.style.setProperty('--popover', tokens.popover)
  root.style.setProperty('--popover-foreground', tokens.popoverForeground)
  root.style.setProperty('--primary', tokens.primary)
  root.style.setProperty('--primary-foreground', tokens.primaryForeground)
  root.style.setProperty('--primary-bright', tokens.primaryBright)
  root.style.setProperty('--secondary', tokens.secondary)
  root.style.setProperty('--secondary-foreground', tokens.secondaryForeground)
  root.style.setProperty('--muted', tokens.muted)
  root.style.setProperty('--muted-foreground', tokens.mutedForeground)
  root.style.setProperty('--accent', tokens.accent)
  root.style.setProperty('--accent-foreground', tokens.accentForeground)
  root.style.setProperty('--destructive', tokens.destructive)
  root.style.setProperty('--destructive-foreground', tokens.destructiveForeground)
  root.style.setProperty('--border', tokens.border)
  root.style.setProperty('--input', tokens.input)
  root.style.setProperty('--ring', tokens.ring)

  // Surface Hierarchy, Panel, and Archival Elevation variables
  root.style.setProperty('--panel', tokens.panel || tokens.card)
  root.style.setProperty('--panel-foreground', tokens.panelForeground || tokens.foreground)
  root.style.setProperty('--panel-border', tokens.panelBorder || tokens.border)
  root.style.setProperty('--surface', tokens.background)
  root.style.setProperty('--surface-deep', tokens.surfaceDeep)
  root.style.setProperty('--surface-container', tokens.surfaceContainer || tokens.card)
  root.style.setProperty('--surface-container-low', tokens.surfaceContainerLow || tokens.muted)
  root.style.setProperty('--surface-container-high', tokens.surfaceContainerHigh || tokens.secondary)
  root.style.setProperty('--frame-border', tokens.frameBorder)
  root.style.setProperty('--shadow-ink', tokens.shadowInk)
  root.style.setProperty('--hatch-a', tokens.hatchPrimary)
  root.style.setProperty('--hatch-b', tokens.hatchSecondary)
  root.style.setProperty('--scrollbar-track', tokens.scrollbarTrack)

  // Archival Print-Ink Semantic Status tokens
  root.style.setProperty('--status-success', tokens.statusSuccess)
  root.style.setProperty('--status-success-foreground', tokens.statusSuccessForeground)
  root.style.setProperty('--status-danger', tokens.statusDanger)
  root.style.setProperty('--status-danger-foreground', tokens.statusDangerForeground)
  root.style.setProperty('--status-warning', tokens.statusWarning)
  root.style.setProperty('--status-warning-foreground', tokens.statusWarningForeground)
  root.style.setProperty('--status-info', tokens.statusInfo)
  root.style.setProperty('--status-info-foreground', tokens.statusInfoForeground)
}

export function ColorThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<string>(DEFAULT_THEME_ID)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const resolved = resolveThemeId(saved)
      setThemeIdState(resolved)
      applyThemeTokensToDom(getThemeById(resolved))
    } catch {
      applyThemeTokensToDom(getThemeById(DEFAULT_THEME_ID))
    }
  }, [])

  const setThemeId = useCallback((id: string) => {
    const resolved = resolveThemeId(id)
    setThemeIdState(resolved)
    const theme = getThemeById(resolved)
    applyThemeTokensToDom(theme)
    try {
      localStorage.setItem(STORAGE_KEY, resolved)
    } catch {
      // Ignore localStorage write error
    }
  }, [])

  const toggleMode = useCallback(() => {
    setThemeIdState((prevId) => {
      const nextId = toggleThemeMode(prevId)
      const theme = getThemeById(nextId)
      applyThemeTokensToDom(theme)
      try {
        localStorage.setItem(STORAGE_KEY, nextId)
      } catch {}
      return nextId
    })
  }, [])

  const activeTheme = useMemo(() => getThemeById(themeId), [themeId])

  const contextValue = useMemo<ColorThemeContextValue>(
    () => ({
      activeTheme,
      activeThemeId: themeId,
      themeMode: activeTheme.mode,
      setThemeId,
      toggleMode,
      availableThemes: COLOR_THEMES,
    }),
    [activeTheme, themeId, setThemeId, toggleMode]
  )

  return (
    <ColorThemeContext.Provider value={contextValue}>
      {children}
    </ColorThemeContext.Provider>
  )
}

export function useColorTheme(): ColorThemeContextValue {
  const ctx = useContext(ColorThemeContext)
  if (!ctx) {
    const fallbackTheme = getThemeById(DEFAULT_THEME_ID)
    return {
      activeTheme: fallbackTheme,
      activeThemeId: DEFAULT_THEME_ID,
      themeMode: fallbackTheme.mode,
      setThemeId: () => {},
      toggleMode: () => {},
      availableThemes: COLOR_THEMES,
    }
  }
  return ctx
}
