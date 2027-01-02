import type { ColorThemeSpec, ThemeMode } from './theme-types'
import { archivalParchmentTheme } from './definitions/archival-parchment'
import { archivalObsidianTheme } from './definitions/archival-obsidian'
import { amberPhosphorTheme } from './definitions/amber-phosphor'
import { cyberEmeraldTheme } from './definitions/cyber-emerald'
import { midnightSapphireTheme } from './definitions/midnight-sapphire'
import { crimsonDraculaTheme } from './definitions/crimson-dracula'
import { solarSepiaTheme } from './definitions/solar-sepia'
import { synthwaveNeonTheme } from './definitions/synthwave-neon'
import { nordicFrostTheme } from './definitions/nordic-frost'
import { paperMonoTheme } from './definitions/paper-mono'
import { solarParchmentTheme } from './definitions/solar-parchment'
import { nordicGlacierTheme } from './definitions/nordic-glacier'
import { calmCharcoalTheme } from './definitions/calm-charcoal'

export const COLOR_THEMES: ColorThemeSpec[] = [
  archivalParchmentTheme,
  archivalObsidianTheme,
  paperMonoTheme,
  solarParchmentTheme,
  nordicGlacierTheme,
  amberPhosphorTheme,
  cyberEmeraldTheme,
  midnightSapphireTheme,
  crimsonDraculaTheme,
  solarSepiaTheme,
  synthwaveNeonTheme,
  nordicFrostTheme,
]

export const SECRET_THEMES: ColorThemeSpec[] = [calmCharcoalTheme]

export const ALL_THEMES: ColorThemeSpec[] = [...COLOR_THEMES, ...SECRET_THEMES]

export const DEFAULT_THEME_ID = archivalParchmentTheme.id
export const DEFAULT_DARK_THEME_ID = archivalObsidianTheme.id
export const DEFAULT_LIGHT_THEME_ID = archivalParchmentTheme.id

export function isValidThemeId(id: string): boolean {
  return ALL_THEMES.some((t) => t.id === id)
}

export function unlockSecretThemeInList(
  currentIds: readonly string[],
  themeId: string
): { nextIds: string[]; newlyUnlocked: boolean } {
  if (!SECRET_THEMES.some((t) => t.id === themeId) || currentIds.includes(themeId)) {
    return { nextIds: [...currentIds], newlyUnlocked: false }
  }
  return { nextIds: [...currentIds, themeId], newlyUnlocked: true }
}

export function resolveThemeId(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_THEME_ID
  return isValidThemeId(raw) ? raw : DEFAULT_THEME_ID
}

export function getThemeById(id: string | null | undefined): ColorThemeSpec {
  const resolvedId = resolveThemeId(id)
  return ALL_THEMES.find((t) => t.id === resolvedId) || archivalParchmentTheme
}

export function getThemesByMode(mode: ThemeMode): ColorThemeSpec[] {
  return COLOR_THEMES.filter((t) => t.mode === mode)
}

/**
 * Quick toggle between corresponding Light and Dark print-edition themes.
 */
export function toggleThemeMode(currentThemeId: string): string {
  const current = getThemeById(currentThemeId)
  if (current.mode === 'dark') {
    if (current.id === 'archival-obsidian' || current.id === 'calm-charcoal') {
      return archivalParchmentTheme.id
    }
    if (current.id === 'solar-sepia') return solarParchmentTheme.id
    if (current.id === 'nordic-frost' || current.id === 'midnight-sapphire') return nordicGlacierTheme.id
    return paperMonoTheme.id
  }
  if (current.id === 'paper-mono') return amberPhosphorTheme.id
  if (current.id === 'solar-parchment') return solarSepiaTheme.id
  if (current.id === 'nordic-glacier') return nordicFrostTheme.id
  return archivalObsidianTheme.id
}
