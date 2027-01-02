'use client'

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react'
import type { ColorThemeSpec } from './theme-types'
import {
  COLOR_THEMES,
  SECRET_THEMES,
  DEFAULT_THEME_ID,
  getThemeById,
  resolveThemeId,
  toggleThemeMode,
  unlockSecretThemeInList,
} from './theme-registry'

const STORAGE_KEY = 'mold_v2_color_theme'
const SECRET_THEMES_STORAGE_KEY = 'finalist_secret_themes_v1'

interface ColorThemeContextValue {
  activeTheme: ColorThemeSpec
  activeThemeId: string
  themeMode: 'dark' | 'light'
  setThemeId: (themeId: string) => void
  toggleMode: () => void
  availableThemes: ColorThemeSpec[]
  secretThemes: ColorThemeSpec[]
  unlockedSecretThemeIds: string[]
  unlockSecretTheme: (themeId: string) => boolean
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
  const [unlockedSecretThemeIds, setUnlockedSecretThemeIds] = useState<string[]>([])
  const unlockedSecretsRef = useRef<string[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const resolved = resolveThemeId(saved)
      setThemeIdState(resolved)
      applyThemeTokensToDom(getThemeById(resolved))
    } catch {
      applyThemeTokensToDom(getThemeById(DEFAULT_THEME_ID))
    }
    try {
      const rawSecrets = localStorage.getItem(SECRET_THEMES_STORAGE_KEY)
      if (rawSecrets) {
        const parsed = JSON.parse(rawSecrets)
        if (Array.isArray(parsed)) {
          const validIds = Array.from(
            new Set(
              parsed.filter(
                (id): id is string =>
                  typeof id === 'string' && SECRET_THEMES.some((t) => t.id === id)
              )
            )
          )
          unlockedSecretsRef.current = validIds
          setUnlockedSecretThemeIds(validIds)
        }
      }
    } catch {
      // ignore secret storage errors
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

  const unlockSecretTheme = useCallback((id: string): boolean => {
    const { nextIds, newlyUnlocked } = unlockSecretThemeInList(unlockedSecretsRef.current, id)
    if (!newlyUnlocked) return false
    unlockedSecretsRef.current = nextIds
    setUnlockedSecretThemeIds(nextIds)
    try {
      localStorage.setItem(SECRET_THEMES_STORAGE_KEY, JSON.stringify(nextIds))
    } catch {
      // Ignore storage write error
    }
    return true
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

  const availableThemes = useMemo(() => {
    const unlockedSecrets = SECRET_THEMES.filter((t) =>
      unlockedSecretThemeIds.includes(t.id)
    )
    return [...COLOR_THEMES, ...unlockedSecrets]
  }, [unlockedSecretThemeIds])

  const contextValue = useMemo<ColorThemeContextValue>(
    () => ({
      activeTheme,
      activeThemeId: themeId,
      themeMode: activeTheme.mode,
      setThemeId,
      toggleMode,
      availableThemes,
      secretThemes: SECRET_THEMES,
      unlockedSecretThemeIds,
      unlockSecretTheme,
    }),
    [
      activeTheme,
      themeId,
      setThemeId,
      toggleMode,
      availableThemes,
      unlockedSecretThemeIds,
      unlockSecretTheme,
    ]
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
      secretThemes: SECRET_THEMES,
      unlockedSecretThemeIds: [],
      unlockSecretTheme: () => false,
    }
  }
  return ctx
}
