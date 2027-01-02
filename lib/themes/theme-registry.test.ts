import test from 'node:test'
import assert from 'node:assert/strict'
import {
  COLOR_THEMES,
  DEFAULT_THEME_ID,
  DEFAULT_DARK_THEME_ID,
  DEFAULT_LIGHT_THEME_ID,
  getThemeById,
  isValidThemeId,
  resolveThemeId,
  getThemesByMode,
  toggleThemeMode,
} from './theme-registry'

const EXTENDED_ARCHIVAL_TOKENS = [
  'primaryBright',
  'surfaceDeep',
  'frameBorder',
  'shadowInk',
  'hatchPrimary',
  'hatchSecondary',
  'scrollbarTrack',
  'statusSuccess',
  'statusSuccessForeground',
  'statusDanger',
  'statusDangerForeground',
  'statusWarning',
  'statusWarningForeground',
  'statusInfo',
  'statusInfoForeground',
] as const

const LEGACY_THEME_IDS = [
  'amber-phosphor',
  'paper-mono',
  'solar-parchment',
  'nordic-glacier',
  'cyber-emerald',
  'midnight-sapphire',
  'crimson-dracula',
  'solar-sepia',
  'synthwave-neon',
  'nordic-frost',
] as const

test('Color Theme Registry: exports all 12 archival print-edition themes with archival defaults', () => {
  assert.equal(COLOR_THEMES.length, 12, 'Must have exactly 12 registered themes')
  assert.equal(DEFAULT_THEME_ID, 'archival-parchment')
  assert.equal(DEFAULT_LIGHT_THEME_ID, 'archival-parchment')
  assert.equal(DEFAULT_DARK_THEME_ID, 'archival-obsidian')

  const defaultTheme = COLOR_THEMES.find((t) => t.id === DEFAULT_THEME_ID)
  assert.ok(defaultTheme, 'Default theme must be present in registry')
  assert.equal(defaultTheme.mode, 'light')

  const defaultDarkTheme = COLOR_THEMES.find((t) => t.id === DEFAULT_DARK_THEME_ID)
  assert.ok(defaultDarkTheme, 'Default dark theme must be present in registry')
  assert.equal(defaultDarkTheme.mode, 'dark')

  const paperTheme = COLOR_THEMES.find((t) => t.id === 'paper-mono')
  assert.ok(paperTheme, 'Paper Mono must exist in registry')
  assert.equal(paperTheme.mode, 'light')

  const parchmentTheme = COLOR_THEMES.find((t) => t.id === 'solar-parchment')
  assert.ok(parchmentTheme, 'Solar Parchment must exist in registry')
  assert.equal(parchmentTheme.mode, 'light')

  const glacierTheme = COLOR_THEMES.find((t) => t.id === 'nordic-glacier')
  assert.ok(glacierTheme, 'Nordic Glacier must exist in registry')
  assert.equal(glacierTheme.mode, 'light')
})

test('Color Theme Registry: all 12 themes have unique ids, required core tokens, and extended archival tokens', () => {
  const seenIds = new Set<string>()
  for (const theme of COLOR_THEMES) {
    assert.ok(theme.id, 'Theme must have an id')
    assert.equal(seenIds.has(theme.id), false, `Duplicate theme id: ${theme.id}`)
    seenIds.add(theme.id)
    assert.ok(theme.name, `Theme ${theme.id} must have a name`)
    assert.ok(theme.mode === 'dark' || theme.mode === 'light', `Theme ${theme.id} mode must be dark or light`)
    assert.ok(theme.preview?.accent, `Theme ${theme.id} must have preview accent color`)
    assert.ok(theme.tokens.background, `Theme ${theme.id} must define background token`)
    assert.ok(theme.tokens.foreground, `Theme ${theme.id} must define foreground token`)
    assert.ok(theme.tokens.primary, `Theme ${theme.id} must define primary token`)
    assert.ok(theme.tokens.border, `Theme ${theme.id} must define border token`)
    assert.ok(theme.tokens.card, `Theme ${theme.id} must define card token`)

    for (const key of EXTENDED_ARCHIVAL_TOKENS) {
      assert.ok(
        typeof theme.tokens[key] === 'string' && theme.tokens[key].trim().length > 0,
        `Theme ${theme.id} must define extended archival token "${key}"`
      )
    }

    if (theme.mode === 'light') {
      assert.equal(theme.tokens.statusSuccess, '152 55% 28%', `${theme.id} light statusSuccess`)
      assert.equal(theme.tokens.statusDanger, '4 72% 40%', `${theme.id} light statusDanger`)
      assert.equal(theme.tokens.statusWarning, '32 90% 30%', `${theme.id} light statusWarning`)
      assert.equal(theme.tokens.statusInfo, '212 72% 36%', `${theme.id} light statusInfo`)
    } else {
      assert.equal(theme.tokens.statusSuccess, '152 58% 52%', `${theme.id} dark statusSuccess`)
      assert.equal(theme.tokens.statusDanger, '4 78% 64%', `${theme.id} dark statusDanger`)
      assert.equal(theme.tokens.statusWarning, '38 95% 58%', `${theme.id} dark statusWarning`)
      assert.equal(theme.tokens.statusInfo, '206 88% 64%', `${theme.id} dark statusInfo`)
    }
  }
})

test('Color Theme Registry: getThemesByMode returns 4 light and 8 dark themes', () => {
  const darkThemes = getThemesByMode('dark')
  const lightThemes = getThemesByMode('light')

  assert.equal(lightThemes.length, 4, 'Must have exactly 4 light themes')
  assert.equal(darkThemes.length, 8, 'Must have exactly 8 dark themes')
  assert.ok(darkThemes.every((t) => t.mode === 'dark'))
  assert.ok(lightThemes.every((t) => t.mode === 'light'))
})

test('Color Theme Registry: toggleThemeMode swaps archival and legacy pairings cleanly', () => {
  assert.equal(toggleThemeMode('archival-parchment'), 'archival-obsidian')
  assert.equal(toggleThemeMode('archival-obsidian'), 'archival-parchment')
  assert.equal(toggleThemeMode('amber-phosphor'), 'paper-mono')
  assert.equal(toggleThemeMode('paper-mono'), 'amber-phosphor')
  assert.equal(toggleThemeMode('solar-sepia'), 'solar-parchment')
  assert.equal(toggleThemeMode('solar-parchment'), 'solar-sepia')
  assert.equal(toggleThemeMode('nordic-frost'), 'nordic-glacier')
  assert.equal(toggleThemeMode('nordic-glacier'), 'nordic-frost')
  assert.equal(toggleThemeMode('midnight-sapphire'), 'nordic-glacier')
  assert.equal(toggleThemeMode('cyber-emerald'), 'paper-mono')
  assert.equal(toggleThemeMode('crimson-dracula'), 'paper-mono')
  assert.equal(toggleThemeMode('synthwave-neon'), 'paper-mono')
})

test('Color Theme Registry: resolveThemeId and getThemeById fall back cleanly to archival-parchment', () => {
  const existing = getThemeById('synthwave-neon')
  assert.equal(existing.id, 'synthwave-neon')
  assert.equal(existing.name, 'Synthwave 84')

  const paper = getThemeById('paper-mono')
  assert.equal(paper.id, 'paper-mono')
  assert.equal(paper.mode, 'light')

  assert.equal(resolveThemeId('amber-phosphor'), 'amber-phosphor')
  assert.equal(resolveThemeId('archival-obsidian'), 'archival-obsidian')
  assert.equal(resolveThemeId('non-existent-theme-id'), 'archival-parchment')
  assert.equal(resolveThemeId(''), 'archival-parchment')
  assert.equal(resolveThemeId(null), 'archival-parchment')
  assert.equal(resolveThemeId(undefined), 'archival-parchment')

  const fallback = getThemeById('non-existent-theme-id')
  assert.equal(fallback.id, 'archival-parchment', 'Must fallback to archival-parchment on invalid id')

  const nullFallback = getThemeById(null)
  assert.equal(nullFallback.id, 'archival-parchment')
})

test('Color Theme Registry: keeps all 10 legacy theme IDs valid alongside new archival pair', () => {
  assert.equal(isValidThemeId('archival-parchment'), true)
  assert.equal(isValidThemeId('archival-obsidian'), true)
  for (const legacyId of LEGACY_THEME_IDS) {
    assert.equal(isValidThemeId(legacyId), true, `Legacy id "${legacyId}" must stay valid`)
  }
  assert.equal(isValidThemeId('invalid-theme'), false)
})

test('Color Theme Registry: secret Calm Charcoal theme stays separate and resolves cleanly', async () => {
  const { SECRET_THEMES } = await import('./theme-registry')
  const charcoal = SECRET_THEMES.find((t) => t.id === 'calm-charcoal')
  assert.ok(charcoal, 'calm-charcoal must exist in SECRET_THEMES')
  assert.equal(charcoal.secret, true)
  assert.equal(charcoal.mode, 'dark')
  assert.ok(charcoal.unlockHint && charcoal.unlockHint.length > 0)
  for (const key of EXTENDED_ARCHIVAL_TOKENS) {
    assert.ok(charcoal.tokens[key].trim().length > 0, `calm-charcoal must define "${key}"`)
  }
  assert.equal(isValidThemeId('calm-charcoal'), true)
  assert.equal(resolveThemeId('calm-charcoal'), 'calm-charcoal')
  assert.equal(getThemeById('calm-charcoal').id, 'calm-charcoal')
  assert.equal(toggleThemeMode('calm-charcoal'), 'archival-parchment')
  assert.equal(COLOR_THEMES.some((t) => t.id === 'calm-charcoal'), false)

  const { unlockSecretThemeInList } = await import('./theme-registry')
  const first = unlockSecretThemeInList([], 'calm-charcoal')
  assert.deepEqual(first, { nextIds: ['calm-charcoal'], newlyUnlocked: true })
  const dup = unlockSecretThemeInList(first.nextIds, 'calm-charcoal')
  assert.deepEqual(dup, { nextIds: ['calm-charcoal'], newlyUnlocked: false })
  const invalid = unlockSecretThemeInList([], 'archival-obsidian')
  assert.deepEqual(invalid, { nextIds: [], newlyUnlocked: false })
})
