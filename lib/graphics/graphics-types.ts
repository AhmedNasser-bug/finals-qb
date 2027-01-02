export type BoilTier = 'static' | 'subtle' | 'full'

export type BoilTempo = 'still' | 'study' | 'cram'

export type GraphicsPresetId = 'archival-full' | 'study-focus' | 'calm-print' | 'ultra-perf'

export interface GraphicsSettings {
  boilEnabled: boolean
  boilTier: BoilTier
  boilTempo: BoilTempo
  paperTexture: boolean
  scratchCanvas: boolean
  pauseCanvasDuringQuiz: boolean
  hardShadows: boolean
  pressPhysics: boolean
  smoothMotion: boolean
}
