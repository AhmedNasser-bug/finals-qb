import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GRAPHICS_PRESETS,
  GRAPHICS_STORAGE_KEY,
  TEMPO_MS,
  getDefaultGraphicsSettings,
  resolveBoilActive,
  sanitizeGraphicsSettings,
  shouldRunScratchCanvas,
} from './graphics-presets'

test('TEMPO_MS matches archival specimen cadences', () => {
  assert.deepEqual(TEMPO_MS, { still: 180, study: 135, cram: 88 })
})

test('GRAPHICS_STORAGE_KEY uses expected versioned key', () => {
  assert.equal(GRAPHICS_STORAGE_KEY, 'finalist_graphics_settings_v1')
})

test('GRAPHICS_PRESETS defines all 4 presets with exact spec settings', () => {
  assert.deepEqual(Object.keys(GRAPHICS_PRESETS).sort(), [
    'archival-full',
    'calm-print',
    'study-focus',
    'ultra-perf',
  ])

  assert.deepEqual(GRAPHICS_PRESETS['archival-full'], {
    boilEnabled: true,
    boilTier: 'full',
    boilTempo: 'study',
    paperTexture: true,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: true,
    pressPhysics: true,
    smoothMotion: true,
  })

  assert.deepEqual(GRAPHICS_PRESETS['study-focus'], {
    boilEnabled: true,
    boilTier: 'subtle',
    boilTempo: 'study',
    paperTexture: true,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: true,
    pressPhysics: true,
    smoothMotion: true,
  })

  assert.deepEqual(GRAPHICS_PRESETS['calm-print'], {
    boilEnabled: false,
    boilTier: 'static',
    boilTempo: 'still',
    paperTexture: true,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: true,
    pressPhysics: false,
    smoothMotion: false,
  })

  assert.deepEqual(GRAPHICS_PRESETS['ultra-perf'], {
    boilEnabled: false,
    boilTier: 'static',
    boilTempo: 'still',
    paperTexture: false,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: true,
    hardShadows: false,
    pressPhysics: false,
    smoothMotion: false,
  })
})

test('getDefaultGraphicsSettings(true) disables boil, scratch canvas, and smooth motion for reduced motion', () => {
  const defaults = getDefaultGraphicsSettings(true)
  assert.equal(defaults.boilEnabled, false)
  assert.equal(defaults.boilTier, 'static')
  assert.equal(defaults.scratchCanvas, false)
  assert.equal(defaults.pauseCanvasDuringQuiz, true)
  assert.equal(defaults.paperTexture, true)
  assert.equal(defaults.hardShadows, true)
  assert.equal(defaults.smoothMotion, false)
})

test('getDefaultGraphicsSettings(false) returns fresh study-focus defaults', () => {
  const defaults = getDefaultGraphicsSettings(false)
  assert.deepEqual(defaults, GRAPHICS_PRESETS['study-focus'])
  assert.equal(defaults.boilEnabled, true)
  assert.equal(defaults.boilTier, 'subtle')
  assert.equal(defaults.scratchCanvas, false)
  assert.equal(defaults.pauseCanvasDuringQuiz, true)
  assert.equal(defaults.smoothMotion, true)
  assert.notEqual(defaults, GRAPHICS_PRESETS['study-focus'])
})

test('sanitizeGraphicsSettings recovers cleanly from corrupt JSON and invalid values', () => {
  const fallback = getDefaultGraphicsSettings(false)

  // Corrupt JSON strings & non-object JSON
  assert.deepEqual(sanitizeGraphicsSettings('{not valid json', fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings('', fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings('null', fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings('[]', fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings('123', fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings(null, fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings(undefined, fallback), fallback)
  assert.deepEqual(sanitizeGraphicsSettings(['bad'], fallback), fallback)

  // Ensure returned fallback copy cannot mutate original fallback
  const recovered = sanitizeGraphicsSettings('{broken', fallback)
  assert.notEqual(recovered, fallback)

  // Invalid enums and wrong primitive types fall back per field while valid fields survive
  const mixed = sanitizeGraphicsSettings(
    JSON.stringify({
      boilEnabled: 'yes',
      boilTier: 'mega',
      boilTempo: 'hyper',
      paperTexture: false,
      scratchCanvas: 0,
      pauseCanvasDuringQuiz: false,
      hardShadows: 'true',
      pressPhysics: false,
      smoothMotion: 'nope',
    }),
    fallback
  )
  assert.deepEqual(mixed, {
    boilEnabled: true,
    boilTier: 'subtle',
    boilTempo: 'study',
    paperTexture: false,
    scratchCanvas: false,
    pauseCanvasDuringQuiz: false,
    hardShadows: true,
    pressPhysics: false,
    smoothMotion: true,
  })

  // Valid full object override
  const validOverride = sanitizeGraphicsSettings(GRAPHICS_PRESETS['calm-print'], fallback)
  assert.deepEqual(validOverride, GRAPHICS_PRESETS['calm-print'])
})

test('shouldRunScratchCanvas enforces reduced motion, boil, tier, toggle, and quiz pause rules', () => {
  const active = { ...getDefaultGraphicsSettings(false), scratchCanvas: true }

  assert.equal(shouldRunScratchCanvas(active, false, false), true)
  assert.equal(shouldRunScratchCanvas({ ...active, boilTier: 'full' }, false, false), true)
  assert.equal(
    shouldRunScratchCanvas({ ...active, pauseCanvasDuringQuiz: false }, false, true),
    true
  )

  // Blocked cases
  assert.equal(shouldRunScratchCanvas(active, true, false), false)
  assert.equal(shouldRunScratchCanvas({ ...active, boilEnabled: false }, false, false), false)
  assert.equal(shouldRunScratchCanvas({ ...active, boilTier: 'static' }, false, false), false)
  assert.equal(shouldRunScratchCanvas({ ...active, scratchCanvas: false }, false, false), false)
  assert.equal(shouldRunScratchCanvas(active, false, true), false)
})

test('resolveBoilActive enforces boilEnabled, non-static boilTier, and prefersReducedMotion', () => {
  const active = getDefaultGraphicsSettings(false)

  assert.equal(resolveBoilActive(active, false), true)
  assert.equal(resolveBoilActive({ ...active, boilTier: 'full' }, false), true)
  assert.equal(resolveBoilActive(active, true), false)
  assert.equal(resolveBoilActive({ ...active, boilTier: 'full' }, true), false)
  assert.equal(resolveBoilActive({ ...active, boilEnabled: false }, false), false)
  assert.equal(resolveBoilActive({ ...active, boilTier: 'static' }, false), false)
})
