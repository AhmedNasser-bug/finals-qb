# Archival Scratchy Ink Design System Migration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify all 108 app/route files and the 9-scene landing page in `finals-qb` onto the **FINALIST — Archival Scratchy Ink** design system across 12 color themes with user-controllable Graphics Settings and zero hardcoded style violations.

**Architecture:** Extend `ColorThemeProvider` to drive 12 Archival Print-Edition themes (defaulting to `archival-parchment` light and `archival-obsidian` dark) via dynamic HSL CSS variables, introduce a global `GraphicsProvider` + `<InkAtmosphereLayer />` (single SVG displacement filter bank + auto-pausing `#scratch-canvas`), and systematically migrate every component/route across 7 independently testable waves gated by `triage_styles.py --strict`, `pnpm lint`, and `pnpm test`.

**Tech Stack:** Next.js 16.3.1, React 19, TypeScript 5.4, Tailwind CSS 3.4.17, shadcn/ui, Radix UI, KaTeX, Mermaid 11, Clerk, RevenueCat, Node.js test runner (`pnpm test`).

**Spec:** [`docs/superpowers/specs/2026-12-26-archival-scratchy-ink-migration-design.md`](../specs/2026-12-26-archival-scratchy-ink-migration-design.md)

## Global Constraints

- **Package manager:** `pnpm` ONLY (`pnpm install`, `pnpm test`, `pnpm lint`, `pnpm build`). Never run `npm`, `yarn`, or `bun`.
- **Shell chaining:** NEVER use `&&`. Always separate commands with `;` or independent invocations.
- **Tailwind version:** Stay on **Tailwind v3.4.17** (do NOT migrate to Tailwind v4).
- **Design system skill:** Follow `.agents/skills/archival-ink-design-system/SKILL.md` and `.agents/skills/design-system-migration-wave/SKILL.md` on every task.
- **Zero hardcoded styles:** `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict` must pass on each task's target files and across the entire repo in Wave 7.
- **Contrast & non-color state:** Maintain `>= 4.5:1` text contrast and `>= 3:1` UI boundaries; never render raw gold `#E5A900` as small text on `#F4F1E8` parchment; always pair status colors with icons/text (WCAG 1.4.1).
- **Boil restraint:** NEVER apply `.ink-boil` or `.ink-boil-twitch` to body copy, question text, options, inputs, tables, KaTeX math, or Mermaid SVGs.
- **Security & invariants:** Keep `isomorphic-dompurify` (SSR safe), Mermaid `securityLevel: 'strict'`, `type="button"` on non-submit buttons, `focus-ring`, modal focus traps, keyboard hotkeys, Arabic RTL (`dir="rtl"`), A4 `.print-only` ink-friendly resets, `overflow-x: clip`, and exact `top-nav-responsive.test.ts` / `feedback-nav.test.ts` strings.
- **Build hygiene:** Run `rm -rf .next ; pnpm build` for production builds. Terminate any spawned dev server cleanly upon completion (Rule 15).

## Review Focus

1. **Legacy persisted `mold_v2_color_theme` values:** Returning users with `"amber-phosphor"` or a corrupt/unknown string in `localStorage` must hydrate cleanly without FOUC or missing CSS variables (pinned by test in Task 1).
2. **`prefers-reduced-motion: reduce`:** When active on load, SVG boil filters and `#scratch-canvas` must default to off and no animated element may remain stuck hidden at `opacity: 0` (pinned by test in Task 2).
3. **Mid-session theme switch with mounted Mermaid diagram:** Switching from dark obsidian to light parchment while a Mermaid diagram is visible must re-render the diagram with the new theme's archival ink palette while preserving `securityLevel: 'strict'` (pinned by test/check in Task 16).
4. **Quiz auto-pause & rAF cleanup:** Entering a timed quiz with `pauseCanvasDuringQuiz: true` must pause/clear `#scratch-canvas` and leaving must resume without leaking `requestAnimationFrame` handles or resetting `GameEngineProvider` state (pinned by test in Task 2 + wiring check in Task 12).
5. **A4 print & Windows Forced Colors Mode:** Printing (`window.print()`) or using `forced-colors: active` must strip crosshatch textures, hard offset shadows, SVG filters, and `#scratch-canvas` while keeping explicit borders and readable text (pinned by verification in Tasks 3 & 20).

---

### Wave 1: Design System Foundation

#### Task 1: Extended Theme Tokens & 12 Archival Print-Edition Themes
**Files:**
- Modify: `lib/themes/theme-types.ts`
- Create: `lib/themes/definitions/archival-parchment.ts`
- Create: `lib/themes/definitions/archival-obsidian.ts`
- Modify: `lib/themes/definitions/{amber-phosphor,paper-mono,solar-parchment,nordic-glacier,cyber-emerald,midnight-sapphire,crimson-dracula,solar-sepia,synthwave-neon,nordic-frost}.ts`
- Modify: `lib/themes/theme-registry.ts`
- Modify: `lib/themes/theme-context.tsx`
- Modify: `lib/themes/theme-registry.test.ts`

**Interfaces:**
- Produces: `ColorThemeTokens` extended with `primaryBright`, `surfaceDeep`, `frameBorder`, `shadowInk`, `hatchPrimary`, `hatchSecondary`, `scrollbarTrack`, `statusSuccess`, `statusSuccessForeground`, `statusDanger`, `statusDangerForeground`, `statusWarning`, `statusWarningForeground`, `statusInfo`, `statusInfoForeground`.
- Produces: `DEFAULT_THEME_ID = 'archival-parchment'`, `DEFAULT_DARK_THEME_ID = 'archival-obsidian'`, `DEFAULT_LIGHT_THEME_ID = 'archival-parchment'`, `COLOR_THEMES` (12 entries: 4 light + 8 dark), `toggleThemeMode(id)` pairings, and `resolveThemeId(raw: string | null | undefined): string`.

- [ ] **Step 1: Update `lib/themes/theme-registry.test.ts` with failing assertions**
  - Assert `COLOR_THEMES.length === 12`, `DEFAULT_THEME_ID === 'archival-parchment'`, `DEFAULT_DARK_THEME_ID === 'archival-obsidian'`.
  - Assert 4 light + 8 dark themes, every theme supplies all extended archival tokens (`frameBorder`, `shadowInk`, `hatchPrimary`, `hatchSecondary`, `primaryBright`, `surfaceDeep`, `statusSuccess`, `statusDanger`, `statusWarning`, `statusInfo`, `scrollbarTrack`).
  - Assert `toggleThemeMode('archival-parchment') === 'archival-obsidian'` and inverse, plus legacy pairings (`amber-phosphor`↔`paper-mono`, `solar-sepia`↔`solar-parchment`, `nordic-frost`↔`nordic-glacier`).
  - Assert legacy persisted ID `"amber-phosphor"` stays valid (`isValidThemeId('amber-phosphor') === true`) and corrupt/unknown values fall back cleanly to `'archival-parchment'` via `getThemeById`.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `node --experimental-strip-types --import ./test-runner.mjs --test lib/themes/theme-registry.test.ts`
  - Expected: FAIL (`archival-parchment` not found, missing extended tokens).
- [ ] **Step 3: Implement extended `ColorThemeTokens`, `archival-parchment.ts`, `archival-obsidian.ts`, upgrade all 10 existing definitions, and update `theme-registry.ts` + `theme-context.tsx`**
  - Use exact HSL values from `.agents/skills/archival-ink-design-system/references/theme-matrix.md`.
  - In `applyThemeTokensToDom()`, set `root.style.colorScheme = mode`, `root.setAttribute('data-theme-mode', mode)`, `root.setAttribute('data-theme-id', theme.id)`, and write all extended CSS vars (`--primary-bright`, `--surface-deep`, `--frame-border`, `--shadow-ink`, `--hatch-a`, `--hatch-b`, `--scrollbar-track`, `--status-*`).
- [ ] **Step 4: Run tests and TypeScript check**
  - Run: `pnpm lint ; node --experimental-strip-types --import ./test-runner.mjs --test lib/themes/theme-registry.test.ts`
  - Expected: PASS (0 errors).
- [ ] **Step 5: Commit**
  - Run: `git add lib/themes ; git commit -m "feat(themes): add archival parchment/obsidian defaults and 12 print-edition tokens"`

#### Task 2: Graphics Settings Engine & Global `InkAtmosphereLayer`
**Files:**
- Create: `lib/graphics/graphics-types.ts`
- Create: `lib/graphics/graphics-presets.ts`
- Create: `lib/graphics/graphics-context.tsx`
- Create: `lib/graphics/graphics-settings.test.ts`
- Create: `components/mold/common/ink-atmosphere-layer.tsx`

**Interfaces:**
- Produces: `BoilTier`, `BoilTempo`, `GraphicsPresetId`, `GraphicsSettings`, `GRAPHICS_PRESETS`, `TEMPO_MS`, `getDefaultGraphicsSettings(prefersReducedMotion: boolean): GraphicsSettings`, `sanitizeGraphicsSettings(raw: unknown, fallback: GraphicsSettings): GraphicsSettings`, `shouldRunScratchCanvas(settings: GraphicsSettings, prefersReducedMotion: boolean, quizActive: boolean): boolean`.
- Produces: `GraphicsProvider`, `useGraphics()`, and `<InkAtmosphereLayer />` (single global SVG filter bank + `#scratch-canvas`).

- [ ] **Step 1: Write failing unit tests in `lib/graphics/graphics-settings.test.ts`**
  - Assert `TEMPO_MS` equals `{ still: 180, study: 135, cram: 88 }`.
  - Assert `getDefaultGraphicsSettings(true)` sets `boilEnabled: false`, `boilTier: 'static'`, `scratchCanvas: false`.
  - Assert `getDefaultGraphicsSettings(false)` returns `study-focus` defaults (`boilEnabled: true`, `boilTier: 'subtle'`, `pauseCanvasDuringQuiz: true`).
  - Assert `sanitizeGraphicsSettings` recovers cleanly from corrupt JSON / invalid enum values.
  - Assert `shouldRunScratchCanvas` returns `false` when `prefersReducedMotion` is true, when `boilEnabled` is false, when `boilTier === 'static'`, when `scratchCanvas` is false, or when `quizActive && pauseCanvasDuringQuiz` is true.
- [ ] **Step 2: Run test to verify it fails**
  - Run: `node --experimental-strip-types --import ./test-runner.mjs --test lib/graphics/graphics-settings.test.ts`
  - Expected: FAIL (modules missing).
- [ ] **Step 3: Implement `graphics-types.ts`, `graphics-presets.ts`, `graphics-context.tsx`, and `ink-atmosphere-layer.tsx`**
  - Use exact 6 SVG `<filter>` definitions from `.agents/skills/archival-ink-design-system/references/specimen-tokens.md`.
  - Persist settings under `finalist_graphics_settings_v1`. Sync `data-boil`, `data-boil-tier`, `data-boil-frame`, `data-texture`, `data-shadows`, `data-press`, `data-quiz-active` onto `document.documentElement`.
  - Listen to `prefers-reduced-motion` `change` events. Ensure `#scratch-canvas` clears and cancels `requestAnimationFrame` cleanly whenever paused or unmounted.
  - Register `lib/graphics/graphics-settings.test.ts` in `package.json` `"test"` script.
- [ ] **Step 4: Run tests, triage check, and lint**
  - Run: `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict components/mold/common/ink-atmosphere-layer.tsx ; pnpm lint ; node --experimental-strip-types --import ./test-runner.mjs --test lib/graphics/graphics-settings.test.ts`
  - Expected: PASS (0 violations, 0 errors).
- [ ] **Step 5: Commit**
  - Run: `git add lib/graphics components/mold/common/ink-atmosphere-layer.tsx package.json ; git commit -m "feat(graphics): add GraphicsProvider, presets, and global InkAtmosphereLayer"`

#### Task 3: Unified `app/globals.css`, `tailwind.config.ts`, `app/layout.tsx`, `app/providers.tsx` & Dead CSS Removal
**Files:**
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`
- Modify: `app/layout.tsx`
- Modify: `app/providers.tsx`
- Delete: `styles/globals.css`

**Interfaces:**
- Consumes: `GraphicsProvider`, `InkAtmosphereLayer` (Task 2), archival CSS variables (Task 1).
- Produces: Complete Tailwind utility palette (`font-serif`, `font-sans`, `font-mono`, `status.*`, `cat.*`, `frame`, `surface.deep`, `primary.bright`, `shadow-ink*`) and all global Archival Scratchy Ink CSS classes.

- [ ] **Step 1: Update `tailwind.config.ts` with archival fonts, semantic colors, and zero-blur offset shadows**
  - Add `serif: ['"Playfair Display"', 'Georgia', 'serif']`, update `sans` (`"Space Grotesk"`, `var(--font-geist-sans)`), `mono` (`"JetBrains Mono"`, `var(--font-geist-mono)`).
  - Add `primary.bright`, `surface.deep`, `frame`, `status.{success,danger,warning,info}` (with `DEFAULT` & `foreground`), `cat.{0..9}`, and `boxShadow.{ink,ink-sm,ink-accent,ink-hover,ink-press}`.
- [ ] **Step 2: Rewrite `app/globals.css` per `specimen-tokens.md`**
  - Replace dark terminal `:root` defaults with Archival Parchment defaults, add `[data-theme-mode="dark"]` grade/cat fallbacks.
  - Remove `* { border-radius: 0 !important; }`. Set `--radius: 0.125rem;`, `overflow-x: clip`, `color-scheme: light`, `accent-color: hsl(var(--primary))`.
  - Add `.tex-surface*` (with `.tex-paper*`/`.tex-obsidian` aliases), `.ink-frame*`, `.ink-btn*`, `.ink-stamp`, `.ink-input`, `.hinge-divider`, `.faq-content`, boil filter selectors, `html[data-texture|shadows|press="off"]`, `scrollbar-color` + `@supports not (scrollbar-color: auto)`, `@media (forced-colors: active)`, `@media (prefers-reduced-motion: reduce)`, `@media print`, and dynamic `.mermaid-container` overrides using `hsl(var(--...))`.
- [ ] **Step 3: Update `app/layout.tsx` and `app/providers.tsx`; delete `styles/globals.css`**
  - Add `<meta name="color-scheme" content="light dark" />` inside `<head>` in `app/layout.tsx`.
  - Mount `<GraphicsProvider>` and `<InkAtmosphereLayer />` inside `app/providers.tsx` right under `<ColorThemeProvider>`.
  - Remove unused `styles/globals.css`.
- [ ] **Step 4: Verify lint and tests**
  - Run: `pnpm lint ; pnpm test`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - Run: `git add app/globals.css tailwind.config.ts app/layout.tsx app/providers.tsx ; git rm styles/globals.css ; git commit -m "feat(design-system): install unified Archival Scratchy Ink CSS tokens and Tailwind config"`

#### Task 4: Tokenize `lib/types/mold-types.ts` Category & Grade Accents
**Files:**
- Modify: `lib/types/mold-types.ts`

**Interfaces:**
- Consumes: `cat-0..9` and `grade-*` Tailwind classes (Task 3).
- Produces: Zero-violation `ACCENT_COLOR_PALETTES`, `gradeColor()`, `gradeBgClass()`, `gradeBgColor()`.

- [ ] **Step 1: Replace static Tailwind palette strings (`cyan-400`, `violet-400`, `emerald-400`, `amber-400`, `rose-400`, `sky-400`, `purple-400`, `teal-400`, `orange-400`) in `ACCENT_COLOR_PALETTES` with `text-cat-0..9` / `border-t-cat-0..9` (and `text-primary` / `border-t-primary`)**
- [ ] **Step 2: Run strict triage, lint, and tests**
  - Run: `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict lib/types/mold-types.ts ; pnpm lint ; pnpm test`
  - Expected: PASS (0 violations).
- [ ] **Step 3: Commit**
  - Run: `git add lib/types/mold-types.ts ; git commit -m "style(types): tokenize category accents to semantic archival cat-* variables"`

---

### Wave 2: Primitives, Layouts, Navigation & Appearance/Graphics Studio

#### Task 5: UI Primitives, Error, Not-Found & Footer
**Files:**
- Modify: `components/ui/button.tsx`, `components/ui/card.tsx`, `components/ui/input.tsx`, `app/error.tsx`, `app/not-found.tsx`, `components/mold/common/footer.tsx`
- [ ] **Step 1:** Audit target files with `triage_styles.py`.
- [ ] **Step 2:** Migrate variants to `.ink-btn-primary`, `.ink-btn`, `.ink-frame`, `.ink-input`, `.tex-surface`, `font-serif` headings, `font-mono` stamps, `rounded-sm`, and `status-danger` error styling (preserving `role="alert"` and `role="contentinfo"`).
- [ ] **Step 3:** Run `triage_styles.py --strict <files> ; pnpm lint ; pnpm test`.
- [ ] **Step 4:** Update triage ledger and commit (`style(archival-ink): migrate ui primitives, error/404, and footer`).

#### Task 6: Workspace Layouts & Layout Switcher Modal
**Files:**
- Modify: `components/mold/layouts/{base-page-wrapper,default-sidebar-layout,zen-minimal-dock-layout,zen-focus-layout,split-terminal-layout}.tsx`
- Modify: `components/mold/common/layout-switcher-modal.tsx`
- [ ] **Step 1:** Replace `.scanlines` in `BasePageWrapper` with `.tex-surface` (keep optional `surfaceClassName` prop backwards-compatible if needed or keep `scanlinesClassName` deprecated cleanly).
- [ ] **Step 2:** Restyle `LayoutSwitcherModal` using the Hard-Ink Modal recipe (`ink-frame tex-surface`, `bg-foreground/75`, `font-serif` title, preserving focus trap, `tabIndex={-1}`, and Escape dismissal).
- [ ] **Step 3:** Run `triage_styles.py --strict components/mold/layouts components/mold/common/layout-switcher-modal.tsx ; pnpm lint ; pnpm test`.
- [ ] **Step 4:** Update triage ledger and commit.

#### Task 7: Upgrade `ThemeSwitcherModal` into Appearance & Graphics Studio
**Files:**
- Modify: `components/mold/common/theme-switcher-modal.tsx`
- [ ] **Step 1:** Convert modal shell to Hard-Ink Modal recipe with **Themes (12)** and **Graphics** tabs (`role="tablist"`, `role="tab"`, `aria-selected`, keyboard shortcuts `[A]/[D]/[L]` preserved inside Themes tab, `Escape` & focus trap preserved).
- [ ] **Step 2:** Render **Graphics** tab wired to `useGraphics()`: 4 preset buttons (`Archival Full`, `Study Focus`, `Calm Print`, `Ultra Perf`), Boil On/Off toggle, Boil Tier (`Static` / `Subtle` / `Full`), Cadence Tempo (`180ms Still` / `135ms Study` / `88ms Cram`), Paper Crosshatch Texture toggle, Scratch & Dust Canvas toggle, Pause Canvas During Quiz toggle, Hard Offset Shadows toggle, Button Press Physics toggle, and Reset Defaults button — every toggle using `type="button"` and `aria-pressed`.
- [ ] **Step 3:** Run `triage_styles.py --strict components/mold/common/theme-switcher-modal.tsx ; pnpm lint ; pnpm test`.
- [ ] **Step 4:** Update triage ledger and commit.

#### Task 8: Navigation Bars (`TopNavBar`, `SideNavBar`, `BottomMobileNav`, `HomeScreenComponents`)
**Files:**
- Modify: `components/mold/home/{top-nav-bar,side-nav-bar,bottom-mobile-nav,home-screen-components}.tsx`
- [ ] **Step 1:** Restyle top/side/mobile navbars with `.ink-frame-sm` / `border-b-[2.5px] border-frame`, `.tex-surface-deep` / `bg-panel`, `ink-btn` utility controls, archival stamps, and `status-*` semantic badges.
- [ ] **Step 2:** Add a compact `TWITCH` toggle button wired to `useGraphics().toggleBoil()` in `TopNavBar` (and mobile drawer) with `aria-pressed` and visible status dot.
- [ ] **Step 3:** Strictly preserve EVERY literal assertion in `lib/navigation/top-nav-responsive.test.ts` and `lib/navigation/feedback-nav.test.ts` (see `component-recipes.md` §7).
- [ ] **Step 4:** Run `triage_styles.py --strict <files> ; pnpm lint ; pnpm test`.
- [ ] **Step 5:** Update triage ledger and commit.

---

### Wave 3: Core Home Dashboard & Statistics

#### Task 9: Home Shell, Hero Header, Header Well & Action Hub
**Files:** `components/mold/home/{home-screen,home-screen-blocks,hero-header,header-well,action-hub}.tsx`
- [ ] Audit → migrate to `.tex-surface*`, `.ink-frame`, `.ink-btn-primary`, `font-serif` subject title, `ink-boil` trophy stamp, zero `border-glow`/`scanlines`/`font-display` → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

#### Task 10: Mode Selector, Setup Panel & Subject Visual Card
**Files:** `components/mold/home/{mode-selector,setup-panel,setup-panel-blocks,subject-visual-card}.tsx`
- [ ] Audit → migrate challenge/learning groups to `status-danger`/`status-success`, mode cards to `.ink-frame-sm` with `font-serif` labels + `[1..7]` keycaps, setup inputs to `.ink-input`, zero hardcoded palettes → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

#### Task 11: Performance Table, Stats Screen, Streak Ascent & Telemetry Panels
**Files:** `components/mold/home/{performance-table,stats-screen,streak-ascent,telemetry-panel,achievements-panel,session-stats-panel}.tsx`
- [ ] Audit (`stats-screen`: 24 violations, `streak-ascent`: 15 violations) → migrate tables to archival `border-[2.5px] border-frame shadow-ink`, grade pills to `gradeBgColor`, streak flame accents to `status-warning`/`primary` → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

---

### Wave 4: Active Game Runner, Flashcards, Overlays & Mermaid

#### Task 12: Game Runner (Quiz Auto-Pause Hook), Header, Footer, Stat Cell & Error Boundary
**Files:** `components/mold/game/{game-runner,game-header,game-footer,game-stat-cell,game-error-boundary}.tsx`
- [ ] Wire `useGraphics().setQuizActive(true)` on mount / `false` on unmount inside `GameRunner` (keeping `ToastLayer` outermost and `GameEngineProvider` config frozen!).
- [ ] Migrate `game-header.tsx` (29 violations), `game-footer.tsx`, `game-stat-cell.tsx`, `game-error-boundary.tsx` to archival tokens, `status-success`/`danger`/`warning`/`info` segmented progress bar & streak shield, zero `rgba(...)` glows, and static readable timers.
- [ ] Verify `triage_styles.py --strict <files> ; pnpm lint ; pnpm test` → ledger & commit.

#### Task 13: Compound Question Card, Results Screen & Cheat Sheet Terminal
**Files:** `components/mold/game/{question-card-builder,question-card-blocks,question-card-components,results-screen,results-screen-components,cheat-sheet-terminal}.tsx`
- [ ] Migrate `question-card-builder.tsx` (21), `cheat-sheet-terminal.tsx` (24), `results-screen*.tsx` (20) to `.ink-frame bg-card`, static `font-serif` question stems (NO boil on stems/options/KaTeX!), WCAG 1.4.1 option rows (icon + border + tint), and hard-ink results stamps.
- [ ] Verify `triage_styles.py --strict <files> ; pnpm lint ; pnpm test` → ledger & commit.

#### Task 14: Flashcards, Study Map Memory Heatmap & Retention Badge
**Files:** `components/mold/flashcard/{flashcard-screen,flashcard-screen-blocks,flashcard-components,memory-heatmap,retention-badge}.tsx`
- [ ] Migrate `flashcard-screen-blocks.tsx` (28), `memory-heatmap.tsx` (21 — adopt specimen Study Map Matrix cells: known `bg-foreground text-background` `✓`, review `bg-primary text-primary-foreground` `!`, unseen `bg-card`), `flashcard-components.tsx` (10), `retention-badge.tsx` (9).
- [ ] Verify `triage_styles.py --strict <files> ; pnpm lint ; pnpm test` → ledger & commit.

#### Task 15: Achievement Gallery/Toast, Encyclopedia, Onboarding & Guide Overlay
**Files:** `components/mold/achievement/{achievement-gallery,achievement-toast}.tsx`, `components/mold/common/{encyclopedia-overlay,onboarding-screen,guide-overlay,guide-link}.tsx`
- [ ] Migrate to Hard-Ink Modal pattern, inverted toast (`bg-foreground text-background border-2 border-primary shadow-ink-accent`), `.ink-input` search, and `ink-boil` trophy stamps (preserving `aria-live="polite"`, `/` search focus, two-step reset confirm).
- [ ] Verify `triage_styles.py --strict <files> ; pnpm lint ; pnpm test` → ledger & commit.

#### Task 16: Mermaid Dynamic Theme Sync (`securityLevel: 'strict'`)
**Files:** `components/mold/common/mermaid-diagram.tsx`
- [ ] Subscribe to `useColorTheme()` so `mermaid.initialize()` uses `'base'` theme with dynamic CSS variable values (`--card`, `--surface-deep`, `--foreground`, `--frame-border`, `--primary`, `--background`) and re-renders cleanly on `activeThemeId` change while strictly keeping `securityLevel: 'strict'`.
- [ ] Eradicate all 7 hardcoded violations (spinner, error box, warning icon).
- [ ] Verify `triage_styles.py --strict components/mold/common/mermaid-diagram.tsx ; pnpm lint ; pnpm test` → ledger & commit.

---

### Wave 5: Subjects, Importer, AI Wizard, Print & Sharing

#### Task 17: Subject Library, Selector, Cards, Share Modal & Receiver
**Files:** `app/subjects/page.tsx`, `components/mold/subject/{subject-selector,subject-selector-blocks,subject-selector-components,user-subject-card,example-module-card,neural-core-panel,share-modal,share-modal-blocks,share-receiver}.tsx`
- [ ] Audit → migrate cards to `.ink-frame-sm`, inverted stamps, `.ink-input`, zero hardcoded palettes → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

#### Task 18: Subject JSON Importer
**Files:** `components/mold/subject/{subject-importer,subject-importer-steps,subject-importer-blocks,subject-importer-components}.tsx`
- [ ] Audit (`subject-importer-steps.tsx`: 25 violations, `blocks`: 11) → migrate recovery warnings to `status-warning`, validation errors to `status-danger`, dropzone to dashed `border-2 border-frame` → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

#### Task 19: AI Question Generator Wizard (137 Violations)
**Files:** `components/mold/home/add-questions-wizard.tsx` (decompose sub-blocks into focused sibling module(s) if keeping exports clean keeps files under 300 LOC)
- [ ] Eradicate all 137 raw hexes, `zinc-*`, `text-white`, `bg-black`, and legacy terminal classes while keeping every prompt/validation/generation behavior, Escape handler, and ARIA state intact.
- [ ] Verify `triage_styles.py --strict <files> ; pnpm lint ; pnpm test` → ledger & commit.

#### Task 20: Print Layout & Offline HTML Sheet Export
**Files:** `components/mold/subject/print-layout.tsx`, `lib/subject/subject-sharing.ts`
- [ ] Clean all non-semantic `gray-*`/`blue-*` classes in `print-layout.tsx` (22 violations) using semantic tokens while guaranteeing `@media print` renders crisp black ink on white paper with zero textures/shadows/filters.
- [ ] Update offline HTML sheet CSS palette in `lib/subject/subject-sharing.ts` to match Archival Parchment / Obsidian tokens.
- [ ] Verify `triage_styles.py --strict components/mold/subject/print-layout.tsx ; pnpm lint ; pnpm test` → ledger & commit.

---

### Wave 6: Secondary Routes & Landing Page Unification

#### Task 21: Protocol Guide Route
**Files:** `app/guide/page.tsx`, `components/mold/guide/{guide-page-content,guide-sections}.tsx`
- [ ] Audit (`guide-sections`: 23, `guide-page-content`: 14) → migrate to `.tex-surface*`, `.ink-frame`, `font-serif` headings, torn-paper `.hinge-divider` section breaks → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

#### Task 22: Telemetry & Lighthouse Analytics Lab
**Files:** `app/analytics/page.tsx`, `components/mold/analytics/analytics-dashboard.tsx`
- [ ] Audit (39 violations) → migrate tabs, metric cards, CWV scores, and friction logs to archival `.ink-frame-sm` + `status-success/warning/danger/info` + `tabular-nums` mono → `triage_styles.py --strict` → `pnpm lint ; pnpm test` → ledger & commit.

#### Task 23: Pricing, Paywall Modal, RevenueCat Logo & Clerk Theme Alignment
**Files:** `app/pricing/page.tsx`, `components/mold/payment/{paywall-modal,revenuecat-logo}.tsx`, `app/layout.tsx` (Clerk `appearance` alignment)
- [ ] Audit (`pricing`: 20, `paywall-modal`: 13, `revenuecat-logo`: 5) → migrate pricing matrix/cards/CTAs/alerts to archival `.ink-frame`, `.ink-btn-primary`, `status-*` tokens, and align Clerk `appearance` variables with archival typography & `2px` radius.
- [ ] Verify `triage_styles.py --strict app/pricing/page.tsx components/mold/payment ; pnpm lint ; pnpm test` → ledger & commit.

#### Task 24: Unify Landing Page (`components/landing/`) with Global Atmosphere
**Files:** `components/landing/{landing.css,fold-engine.tsx,landing-page.tsx,faq-accordion.tsx,hero-actions.tsx,workspace-copy-action.tsx}`
- [ ] Remove duplicate `<svg>` displacement filter bank and duplicate `#scratch-canvas` from `fold-engine.tsx`; consume `useGraphics()` so the header `TWITCH` toggle and theme switcher stay 100% synced across landing and app.
- [ ] Replace raw `#F4F1E8`/`#0D0D0C`/`#E5A900` hexes, `text-black`/`text-white`, and inline SVG hexes across `landing.css`, `landing-page.tsx` (22 violations), and `faq-accordion.tsx` with semantic archival variables (`hsl(var(--...))`).
- [ ] Preserve the 9-scene 3D cardstock fold physics, `overflow-x: clip`, swift-dash wheel scroll, and right-edge progression rail.
- [ ] Verify `triage_styles.py --strict components/landing ; pnpm lint ; pnpm test` → ledger & commit.

---

### Wave 7: Final Zero-Debt Gate & Visual QA

#### Task 25: Full Verification, Production Build & `/browser` Subagent QA
**Files:** `.agents/triages/hardcoded-styles-registry.json` (final ledger entry)
- [ ] **Step 1:** Run `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict` → confirm **0 violations across 0 files**.
- [ ] **Step 2:** Run `rm -rf .next ; pnpm lint ; pnpm test ; pnpm build` → confirm all pass cleanly.
- [ ] **Step 3:** Start dev server with `run_command` (`IsDaemon: true`, `pnpm dev --port 3000`) and delegate comprehensive visual/interactive verification to the `/browser` subagent covering:
  - `/` Landing 9-scene cardstock fold & `TWITCH` toggle syncing across routes.
  - Default `archival-parchment`, toggled `archival-obsidian`, `solar-parchment`, and `midnight-sapphire`.
  - Appearance & Graphics Studio **Graphics** tab toggles (`static`/`subtle`/`full`, `180/135/88ms`, texture off, shadows off, press off, quiz auto-pause).
  - Active quiz session (KaTeX math, Mermaid diagram dynamic theme swap, option WCAG states, `data-quiz-active="true"` canvas pause).
  - Flashcards & Study Map Matrix cells, Arabic RTL (`/?subject=feasibility-study`), `/subjects`, `/guide`, `/analytics`, `/pricing`, and mobile drawer at `375px` width.
- [ ] **Step 4:** Terminate the spawned dev server cleanly (`kill -9 <pid>`, Rule 15) and commit final ledger update.
