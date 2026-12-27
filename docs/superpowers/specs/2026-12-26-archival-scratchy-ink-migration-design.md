# FINALIST — Archival Scratchy Ink Design System Migration Spec

**Date:** 2026-12-26  
**Repository:** `AhmedNasser-bug/finals-qb`  
**Status:** Ready for Plan Review

---

## 1. Intent & Why

FINALIST currently ships **two conflicting design systems**:

- **Marketing / Landing (`components/landing/`):** Already implements the **Archival Scratchy Ink** aesthetic scoped under `.fl-landing` (warm `#F4F1E8` crosshatched parchment, `#0D0D0C` obsidian ink, `#E5A900` highlighter gold, `Playfair Display` / `Space Grotesk` / `JetBrains Mono`, `2px`/`2.5px` ink borders, `0px`-blur hard-offset shadows, two-tier SVG ink-boil, and film-scratch dust canvas).
- **Application (108 files across `/`, `/subjects`, `/guide`, `/analytics`, `/pricing`, `/upgrade`, game runner, flashcards, overlays, modals, Mermaid, Clerk, RevenueCat):** Still runs the legacy **MOLD V2 "High-Fidelity Terminal"** dark UI (`* { border-radius: 0 !important; }`, `.scanlines`, `.border-glow*`, `.cta-gradient`, `.glass`, dark scrollbars, and **600+ hardcoded style violations**).

This migration unifies the entire product onto **one cohesive Archival Scratchy Ink visual language** that:
1. Preserves and elevates multi-theme switching (**same scratchy ink grammar across 12 color themes**).
2. Gives learners **granular, persisted graphics controls in Settings** (so tactile ink-boil and dust stay joyful without hurting exam focus or low-end batteries).
3. Uses **archival print-ink semantic status tokens** (WCAG AA on both parchment and obsidian).
4. **Eradicates every hardcoded hex, static Tailwind color scale, literal white/black, `rgba(...)` glow, and legacy terminal class** across `app/`, `components/`, and `lib/types/`.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Unify all routes (`/`, `/landing`, `/subjects`, `/guide`, `/analytics`, `/pricing`, `/upgrade`, `error.tsx`, `not-found.tsx`), overlays, modals, flashcards, quiz engine, Mermaid diagrams, Clerk auth UI, RevenueCat paywall/badges, and offline HTML/print exports under the Archival Scratchy Ink system.
- Upgrade the theme registry from 10 legacy themes to **12 Archival Print-Edition themes** (4 light + 8 dark), defaulting to `archival-parchment` (light) paired with `archival-obsidian` (dark).
- Introduce `lib/graphics/` (`GraphicsProvider` + `<InkAtmosphereLayer />`) with 4 presets, a quick `TWITCH` toggle in `TopNavBar`, and a full **Graphics** tab inside the upgraded Appearance & Graphics Studio modal.
- Achieve **0 violations** on `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict`.
- Delete dead duplicate `styles/globals.css` and eliminate duplicate SVG filter banks / scratch canvases in `components/landing/`.
- Keep `pnpm lint`, `pnpm test`, and `rm -rf .next ; pnpm build` 100% green, with full visual QA via `/browser` subagent.

### Non-Goals
- Upgrading Tailwind CSS from `v3.4.17` to `v4`.
- Changing core data contracts (`GameState`, `RunRecord`, `FullSubjectData`, `Achievement`).
- Removing Clerk or RevenueCat integrations or altering payment flows.
- Modifying quiz scoring, timer math, or SM-2 spaced repetition logic.

### Anti-Goals (Would Constitute Failure Even If Compilation Succeeds)
- Applying `.ink-boil` or `.ink-boil-twitch` SVG displacement filters to readable body copy, question stems, answer options, inputs, tables, KaTeX math, or Mermaid diagrams.
- Shipping raw `#E5A900` gold text directly on `#F4F1E8` parchment (`1.85:1` contrast fails WCAG); gold on light surfaces must be used as fills (`bg-primary text-primary-foreground`, `9.22:1`), inverted stamps (`bg-foreground text-primary`, `9.22:1`), or decorative borders/underlines.
- Breaking Light/Dark contrast (`< 4.5:1` normal text, `< 3:1` large text/UI boundaries), Forced Colors Mode, Arabic RTL (`dir="rtl"`), A4 `.print-only` ink-friendly printouts, keyboard hotkeys, modal focus traps, or unit-test DOM/string contracts.
- Leaving any `.fl-landing` vs main-app design-system split or duplicate SVG filter bank.

---

## 3. Approaches Considered & Decisions Made

| Decision Area | Alternatives Considered | Chosen Approach & Rationale |
| --- | --- | --- |
| **Theme Architecture** | (A) Archival defaults + 12 re-skinned print editions · (B) 2-theme pair only · (C) Single paper surface, remove switcher | **Option A:** User wants *"the style I sent but in different color themes"*. Keeping 12 print-edition themes preserves user choice and landing copy (`"10+ THEMES"`) while guaranteeing every theme inherits crosshatching, `2px`/`2.5px` ink borders, `0px`-blur offset shadows, and the serif/sans/mono typography triad. |
| **Ink-Boil & Scratch Canvas** | (A) Restrained app atmosphere + granular Settings controls · (B) Unthrottled everywhere · (C) Static ink only in app | **Option A:** Matches user's *"we will see how option a goes, and yeah the graphics should be highly controllable in the settings"*. Keeps decorative energy high while defaulting boil off on `prefers-reduced-motion` and auto-pausing `#scratch-canvas` during active timed quizzes. |
| **Semantic Status Palette** | (A) Archival print-ink accents · (B) Strict 6-ink monochrome + gold | **Option A:** User confirmed `opt a`. Muted forest green, stamp vermilion, burnt ochre, and blueprint cobalt maintain clear quiz/grade/telemetry scannability while harmonizing with warm parchment and obsidian ink at WCAG AA contrast. |
| **Rollout Scope** | Phased deferral of `/analytics` & `/pricing` vs full eradication | **Full scope, zero deferrals:** User requested *"dont defer, eradicate hardcoded bs"*. Delivered cleanly across 7 independently testable waves. |
| **Corner Radius & Tailwind** | Keep `0px !important` vs specimen `2px` (`rounded-sm`) + `rounded-full` dots; Tailwind v3 vs v4 | Retire `* { border-radius: 0 !important; }` in favor of `--radius: 0.125rem` (`2px`) + `rounded-full` indicator dots. Stay on **Tailwind v3.4.17** to avoid conflating a bundler/CSS-engine upgrade with the visual migration. |

---

## 4. Architecture & Contracts

### 4.1 Token Layer (`app/globals.css`, `tailwind.config.ts`, `app/layout.tsx`)
- Replace legacy dark-terminal variables in `app/globals.css` with Archival Parchment defaults in `:root` (`--background: 45 36% 93%`, `--surface-deep: 43 32% 86%`, `--foreground: 60 4% 5%`, `--muted-foreground: 42 8% 31%`, `--primary: 44 100% 45%`, `--primary-bright: 48 100% 48%`, `--frame-border: 60 4% 5%`, `--shadow-ink: 60 4% 5%`, `--hatch-a`, `--hatch-b`, `--scrollbar-track`, `--status-success/danger/warning/info` + `*-foreground`, `--grade-*`, `--cat-0..9`, `--radius: 0.125rem`).
- Define unified utility classes: `.tex-surface` / `.tex-surface-deep` / `.tex-surface-inverted` (with `.tex-paper` / `.tex-paper-deep` / `.tex-obsidian` aliases), `.ink-frame`, `.ink-frame-sm`, `.ink-frame-inverted` (alias `.ink-frame-dark`), `.ink-btn`, `.ink-btn-primary` (alias `.ink-btn-gold`), `.ink-btn-inverted` (alias `.ink-btn-dark`), `.ink-stamp`, `.ink-input`, `.hinge-divider`, `.faq-content`.
- Add `html[data-texture="off"]`, `html[data-shadows="off"]`, `html[data-press="off"]`, `html[data-boil="off"]`, and `html[data-boil-tier]` CSS rules.
- Modern Web Guidance compliance:
  - `<meta name="color-scheme" content="light dark" />` in `app/layout.tsx`.
  - `color-scheme: light | dark` synced on `<html>` by `ColorThemeProvider`.
  - `accent-color: hsl(var(--primary))`.
  - Standard `scrollbar-color` + `scrollbar-width: thin` (never animated) with `@supports not (scrollbar-color: auto)` WebKit fallback.
  - `overflow-x: clip` on `body` (never `overflow-x: hidden`).
  - `@media (forced-colors: active)` border/outline fallbacks using `CanvasText` / `Highlight`.
  - `@media (prefers-reduced-motion: reduce)` disabling ink-boil filters and non-essential motion without leaving elements stuck at `opacity: 0`.
  - `@media print` disabling `#scratch-canvas`, `.ink-filter-bank`, boil filters, crosshatch gradients, and offset shadows for crisp A4 output.
- Update `tailwind.config.ts`: add `fontFamily.serif` (`Playfair Display`), update `sans` (`Space Grotesk`) and `mono` (`JetBrains Mono`), add `colors.surface.deep`, `colors.frame`, `colors.status.*`, `colors.cat.*`, `colors.primary.bright`, `boxShadow.ink`, `boxShadow.ink-sm`, `boxShadow.ink-accent`, `boxShadow.ink-hover`, `boxShadow.ink-press`.
- Delete unused duplicate `styles/globals.css`.

### 4.2 Multi-Theme Engine (`lib/themes/`)
- Extend `ColorThemeTokens` in `lib/themes/theme-types.ts` with required/optional archival tokens: `primaryBright`, `surfaceDeep`, `frameBorder`, `shadowInk`, `hatchPrimary`, `hatchSecondary`, `scrollbarTrack`, `statusSuccess`, `statusSuccessForeground`, `statusDanger`, `statusDangerForeground`, `statusWarning`, `statusWarningForeground`, `statusInfo`, `statusInfoForeground`.
- Create `lib/themes/definitions/archival-parchment.ts` (`id: 'archival-parchment'`, `mode: 'light'`, default) and `lib/themes/definitions/archival-obsidian.ts` (`id: 'archival-obsidian'`, `mode: 'dark'`, default dark pair).
- Upgrade all 10 existing theme definitions (`paper-mono`, `solar-parchment`, `nordic-glacier`, `amber-phosphor`, `cyber-emerald`, `midnight-sapphire`, `crimson-dracula`, `solar-sepia`, `synthwave-neon`, `nordic-frost`) with archival border, shadow, hatch, and print-ink status tokens tuned for WCAG AA contrast.
- Update `lib/themes/theme-registry.ts`: `DEFAULT_THEME_ID = 'archival-parchment'`, `DEFAULT_DARK_THEME_ID = 'archival-obsidian'`, `DEFAULT_LIGHT_THEME_ID = 'archival-parchment'`, keeping all legacy IDs valid in `COLOR_THEMES` so returning users with saved `localStorage` values hydrate cleanly without breakage.
- Update `lib/themes/theme-context.tsx`: set `root.style.colorScheme = mode`, apply all extended archival CSS variables, and fall back safely to `archival-parchment` on corrupt/unknown saved IDs.
- Update `lib/themes/theme-registry.test.ts` to assert 12 themes, 4 light + 8 dark, archival defaults, required archival token completeness, and toggle pairings.

### 4.3 Graphics & Atmosphere Engine (`lib/graphics/`)
- `lib/graphics/graphics-types.ts`:
  ```ts
  export type BoilTier = 'static' | 'subtle' | 'full'
  export type BoilTempo = 'still' | 'study' | 'cram' // 180ms | 135ms | 88ms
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
  }
  ```
- `lib/graphics/graphics-presets.ts`:
  - `archival-full`: boil on, `full`, `study` (135ms), texture on, canvas on, quiz-pause on, shadows on, press on.
  - `study-focus` *(default for general app balance)*: boil on, `subtle`, `study` (135ms), texture on, canvas on, quiz-pause on, shadows on, press on.
  - `calm-print`: boil off, `static`, `still`, texture on, canvas off, quiz-pause on, shadows on, press off.
  - `ultra-perf`: boil off, `static`, `still`, texture off, canvas off, quiz-pause on, shadows off, press off.
  - `TEMPO_MS`: `{ still: 180, study: 135, cram: 88 }`.
- `lib/graphics/graphics-context.tsx`:
  - Persists to `localStorage` key `finalist_graphics_settings_v1`.
  - Respects `window.matchMedia('(prefers-reduced-motion: reduce)')` (listening to `change` events): defaults boil & scratch canvas off when reduced motion is active, without breaking manual override when the user explicitly toggles controls later.
  - Exposes `settings`, `updateSettings(patch)`, `applyPreset(id)`, `resetDefaults()`, `toggleBoil()`, `quizActive`, `setQuizActive(bool)`, and `boilFrame`.
  - Syncs `data-boil`, `data-boil-tier`, `data-boil-frame`, `data-texture`, `data-shadows`, `data-press`, `data-quiz-active` onto `document.documentElement`.
- `components/mold/common/ink-atmosphere-layer.tsx` (mounted once in `app/providers.tsx`):
  - Renders the single global SVG displacement filter bank (`ink-boil-0..2`, `ink-twitch-0..2`) with `width="0" height="0" className="fixed pointer-events-none ink-filter-bank" aria-hidden="true"` (never `display: none`).
  - Renders the single global `#scratch-canvas` with DPR cap (`1` coarse, `min(dpr, 1.25)` fine), light/dark blend-mode awareness (`multiply` vs `screen`), and clean `cancelAnimationFrame` teardown when disabled or paused (`quizActive && settings.pauseCanvasDuringQuiz`).
- **Appearance & Graphics Studio UI:**
  - Upgrade `components/mold/common/theme-switcher-modal.tsx` into a two-tab modal: **Themes (12)** (with archival crosshatch swatch cards) and **Graphics** (4 presets, boil toggle, boil tier selector, cadence tempo `180/135/88ms`, paper texture toggle, scratch canvas toggle, pause-during-quiz toggle, hard shadows toggle, press physics toggle, reset defaults).
  - Add a compact `TWITCH` pill toggle in `TopNavBar` desktop & mobile utility area (preserving all existing `top-nav-responsive.test.ts` and `feedback-nav.test.ts` assertions verbatim).

### 4.4 Mermaid, Clerk, RevenueCat, Print & Offline HTML
- **Mermaid (`components/mold/common/mermaid-diagram.tsx`):** Subscribe to `useColorTheme()`, resolve active CSS variables into `mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', themeVariables: ... })`, and re-render whenever `activeThemeId` changes so diagrams never stick on dark `#1c1b1b` in light mode or vice versa.
- **Clerk (`app/layout.tsx` / `components/mold/common/clerk-appearance.ts`):** Configure Clerk `appearance` variables with archival fonts, border radius (`2px`), primary accent, and frame border matching the active theme.
- **RevenueCat (`app/pricing/page.tsx`, `paywall-modal.tsx`, `revenuecat-logo.tsx`):** Keep RevenueCat recognition visible while moving card/table/alert/CTA styling onto `.ink-frame`, `.ink-btn-primary`, and semantic tokens (`text-status-success`, `text-status-danger`, `text-primary`).
- **Print & Exports (`print-layout.tsx`, `lib/subject/subject-sharing.ts`):** Clean raw `gray-*`/`blue-*` classes in `print-layout.tsx` while guaranteeing ink-safe white paper + black text on `@media print`. Update the standalone offline HTML export stylesheet in `subject-sharing.ts` to Archival Scratchy Ink parchment/obsidian palettes.
- **Landing Page (`components/landing/`):** Remove duplicate `<svg>` filter bank and duplicate `#scratch-canvas` from `fold-engine.tsx` (consume `useGraphics()` + global `InkAtmosphereLayer`), replace raw hexes in `landing-page.tsx`, `faq-accordion.tsx`, and `landing.css` with semantic tokens, and keep the 9-scene 3D cardstock fold physics, swift-dash scroll, and rail navigation intact.

---

## 5. Verification Strategy

1. **Per-Wave Static Gates:**
   - `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict <wave_files>` → exit `0`
   - `pnpm lint ; pnpm test` → exit `0`
2. **Full-Repo Final Gate:**
   - `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict` → **0 violations across 0 files**
   - `rm -rf .next ; pnpm lint ; pnpm test ; pnpm build` → all green
3. **Interactive Visual & A11y QA (`/browser` subagent):**
   - Verify `/` landing 9-scene fold, Archival Parchment default light, Archival Obsidian dark, Solar Parchment, Midnight Sapphire.
   - Verify live Graphics Studio controls (boil tier, tempo, texture off, shadows off, press physics off, quiz auto-pause).
   - Verify active quiz (KaTeX math, Mermaid diagram dynamic theme swap, option states, streak shield), Flashcards & Study Map Matrix, Arabic RTL (`feasibility-study`), `/subjects`, `/guide`, `/analytics`, `/pricing`, mobile drawer (`375px`), and tear down dev server afterward.
