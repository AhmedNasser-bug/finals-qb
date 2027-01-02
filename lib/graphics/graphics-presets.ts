import type {
  BoilTempo,
  BoilTier,
  GraphicsPresetId,
  GraphicsSettings,
} from './graphics-types'

export const GRAPHICS_STORAGE_KEY = 'finalist_graphics_settings_v1'

export const TEMPO_MS: Record<BoilTempo, number> = {
  still: 180,
  study: 135,
  cram: 88,
}

export const GRAPHICS_PRESETS: Record<GraphicsPresetId, GraphicsSettings> = {
  'archival-full': {
    boilEnabled: true,
    boilTier: 'full',
    boilTempo: 'study',
    paperTexture: true,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: true,
    pressPhysics: true,
    smoothMotion: true,
  },
  'study-focus': {
    boilEnabled: true,
    boilTier: 'subtle',
    boilTempo: 'study',
    paperTexture: true,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: true,
    pressPhysics: true,
    smoothMotion: true,
  },
  'calm-print': {
    boilEnabled: false,
    boilTier: 'static',
    boilTempo: 'still',
    paperTexture: true,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: true,
    pressPhysics: false,
    smoothMotion: false,
  },
  'ultra-perf': {
    boilEnabled: false,
    boilTier: 'static',
    boilTempo: 'still',
    paperTexture: false,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: false,
    pressPhysics: false,
    smoothMotion: false,
  },
}

const VALID_BOIL_TIERS = new Set<BoilTier>(['static', 'subtle', 'full'])
const VALID_BOIL_TEMPOS = new Set<BoilTempo>(['still', 'study', 'cram'])

function isBoilTier(value: unknown): value is BoilTier {
  return typeof value === 'string' && VALID_BOIL_TIERS.has(value as BoilTier)
}

function isBoilTempo(value: unknown): value is BoilTempo {
  return typeof value === 'string' && VALID_BOIL_TEMPOS.has(value as BoilTempo)
}

export function getDefaultGraphicsSettings(prefersReducedMotion: boolean): GraphicsSettings {
  if (prefersReducedMotion) {
    return {
      ...GRAPHICS_PRESETS['study-focus'],
      boilEnabled: false,
      boilTier: 'static',
      scratchCanvas: false,
      smoothMotion: false,
    }
  }
  return { ...GRAPHICS_PRESETS['study-focus'] }
}

export function sanitizeGraphicsSettings(
  raw: unknown,
  fallback: GraphicsSettings
): GraphicsSettings {
  let parsed: unknown = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return { ...fallback }
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ...fallback }
  }

  const candidate = parsed as Record<string, unknown>

  return {
    boilEnabled:
      typeof candidate.boilEnabled === 'boolean' ? candidate.boilEnabled : fallback.boilEnabled,
    boilTier: isBoilTier(candidate.boilTier) ? candidate.boilTier : fallback.boilTier,
    boilTempo: isBoilTempo(candidate.boilTempo) ? candidate.boilTempo : fallback.boilTempo,
    paperTexture:
      typeof candidate.paperTexture === 'boolean' ? candidate.paperTexture : fallback.paperTexture,
    scratchCanvas:
      typeof candidate.scratchCanvas === 'boolean'
        ? candidate.scratchCanvas
        : fallback.scratchCanvas,
    pauseCanvasDuringQuiz:
      typeof candidate.pauseCanvasDuringQuiz === 'boolean'
        ? candidate.pauseCanvasDuringQuiz
        : fallback.pauseCanvasDuringQuiz,
    hardShadows:
      typeof candidate.hardShadows === 'boolean' ? candidate.hardShadows : fallback.hardShadows,
    pressPhysics:
      typeof candidate.pressPhysics === 'boolean' ? candidate.pressPhysics : fallback.pressPhysics,
    smoothMotion:
      typeof candidate.smoothMotion === 'boolean' ? candidate.smoothMotion : fallback.smoothMotion,
  }
}

export function resolveBoilActive(
  settings: GraphicsSettings,
  prefersReducedMotion: boolean
): boolean {
  if (prefersReducedMotion) return false
  if (!settings.boilEnabled) return false
  if (settings.boilTier === 'static') return false
  return true
}

export function shouldRunScratchCanvas(
  settings: GraphicsSettings,
  prefersReducedMotion: boolean,
  quizActive: boolean
): boolean {
  if (!resolveBoilActive(settings, prefersReducedMotion)) return false
  if (!settings.scratchCanvas) return false
  if (quizActive && settings.pauseCanvasDuringQuiz) return false
  return true
}
