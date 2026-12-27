---
name: archival-ink-design-system
description: >-
  Authoritative design system skill for FINALIST (MOLD V2) Archival Scratchy Ink aesthetic across all 12 color themes and user-controllable graphics settings. Use whenever creating, styling, migrating, or auditing any UI component, page, modal, diagram, or theme in finals-qb.
---

# FINALIST — Archival Scratchy Ink Design System

This is the single source of truth for styling, layout, motion, theming, and visual verification across the `finals-qb` repository.

## 1. Visual Identity & Non-Negotiables

1. **Tactile Crosshatched Cardstock Surfaces (never flat terminal voids or CRT scanlines):**
   - Use `.tex-surface`, `.tex-surface-deep`, and `.tex-surface-inverted` (aliases: `.tex-paper`, `.tex-paper-deep`, `.tex-obsidian`).
   - Crosshatch layers use `hsl(var(--hatch-a))` and `hsl(var(--hatch-b))` so every theme renders authentic textured cardstock.
   - Do NOT use `.scanlines`, `.glass`, `.cta-gradient`, `.border-glow*`, `.ghost-border`, or `.input-hud`.

2. **Structural Ink Borders:**
   - Primary cards, modals, tables, and panels: `2.5px solid hsl(var(--frame-border))` (`.ink-frame`).
   - Buttons, inputs, tabs, badges, option rows: `2px solid hsl(var(--frame-border))` (`.ink-btn`, `.ink-input`).
   - Inverted dark/light panels: `2.5px solid hsl(var(--background) / 0.85)` (`.ink-frame-inverted`).

3. **Hard-Offset Shadows — Strictly `0px` Blur:**
   - Frames: `box-shadow: 7px 7px 0 hsl(var(--shadow-ink))` (`shadow-ink`).
   - Compact frames: `box-shadow: 4px 4px 0 hsl(var(--shadow-ink))` (`shadow-ink-sm`).
   - Inverted frames / primary accents: `box-shadow: 7px 7px 0 hsl(var(--primary))` (`shadow-ink-accent`).
   - Tactile button press physics: rest `4px 4px 0`, hover `translate(-2px, -2px)` + `6px 6px 0`, active `translate(2px, 2px)` + `1px 1px 0`.
   - NEVER use blurred drop shadows or ambient neon glows (`rgba(254,204,23,...)`, `border-glow*`).

4. **Tight Archival Corner Radius:**
   - Cards, buttons, inputs, modals, and badges: `2px` (`rounded-sm` / `rounded-[2px]`, `--radius: 0.125rem`).
   - Indicator dots ONLY (status pips, rail dots, boil toggle indicator): `rounded-full`.
   - Global `* { border-radius: 0 !important; }` is retired.

5. **Typography Triad:**
   - **Display headings, page titles, question stems, flashcard fronts, modal titles:** `font-serif` (`Playfair Display` 700/900; display `leading-[0.98..1.05]`, questions `leading-snug`, italic spans for highlighter-underline emphasis).
   - **Body prose, answer options, explanations, long descriptions:** `font-sans` (`Space Grotesk` 400/500/600/700; `15px–18px`, `leading-relaxed`).
   - **Telemetry, metadata, labels, keycaps, timers, scores, buttons, stamps:** `font-mono tabular-nums` (`JetBrains Mono` 400/500/600/700; `10px–13px`, uppercase, `tracking-[0.14em..0.2em]`).

## 2. Multi-Theme Rule (Same Grammar in Every Color Theme)

All **12 color themes** (4 light print editions + 8 dark print editions, defaulting to `archival-parchment` light and `archival-obsidian` dark) share the exact same Archival Scratchy Ink grammar.

- **NEVER hardcode hex codes or static Tailwind palettes** in components or routes:
  - Banned hexes include `#F4F1E8`, `#F4F1EA`, `#E7E1D2`, `#0D0D0C`, `#565249`, `#E5A900`, `#F7C600`, `#fecc17`, `#4ae176`, `#07080a`, `#101115`, `#111215`, `#0d0e11`, `#930013`, `#ff4d4d`.
  - Banned static scales include `zinc-*`, `slate-*`, `gray-*`, `neutral-*`, `stone-*`, `amber-*`, `emerald-*`, `red-*`, `orange-*`, `blue-*`, `sky-*`, `cyan-*`, `violet-*`, `purple-*`, `rose-*`, `teal-*`, `indigo-*`, `pink-*`, `yellow-*`, `green-*`, `lime-*`, `fuchsia-*`.
  - Banned literals include `text-white`, `bg-black`, `hover:text-white`, `hover:bg-black`.
  - Banned shadows include any `rgba(...)` inside `shadow-[...]`.
- **Always use semantic design tokens:**
  - Surfaces & text: `bg-background`, `bg-card`, `bg-panel`, `bg-secondary`, `bg-muted`, `bg-surface-deep`, `text-foreground`, `text-muted-foreground`, `text-primary`, `text-primary-foreground`, `border-border`, `border-frame`.
  - Status print inks: `text-status-success` / `bg-status-success`, `text-status-danger` / `bg-status-danger`, `text-status-warning` / `bg-status-warning`, `text-status-info` / `bg-status-info` (always paired with `*-foreground` when used as filled backgrounds).
  - Grades & categories: `text-grade-*`, `bg-grade-*`, `text-cat-*`, `border-t-cat-*`.
  - SVGs: use `currentColor` or `hsl(var(--primary))` / `hsl(var(--foreground))` / `hsl(var(--background))`.

## 3. Two-Tier Ink-Boil & User-Controllable Graphics Settings

Controlled globally by `GraphicsProvider` + `<InkAtmosphereLayer />` mounted once in `app/providers.tsx`. Data attributes are synced onto `<html>`: `data-boil`, `data-boil-tier`, `data-boil-frame`, `data-texture`, `data-shadows`, `data-press`, and `data-quiz-active`.

| Tier | Class | Scale | Allowed Targets |
| --- | --- | --- | --- |
| **Static** | *(none)* | `0` | **Mandatory** for body copy, question stems, options, form inputs, tables, KaTeX math, Mermaid SVGs, and Calm Print mode. |
| **Tier 1** | `.ink-boil` | `1.9–2.5` | Brand mark, torn-paper `.hinge-divider`, tilted `.ink-stamp` badges, subtle decorative icons. |
| **Tier 2** | `.ink-boil-twitch` | `3.6–4.8` | Hero underline strokes, decorative SVG etchings, empty-state / victory illustrations. |

- **SVG Filter Bank Rule:** NEVER apply `display: none` to the SVG holding `<defs><filter>...</filter></defs>`. Use `width="0" height="0" className="fixed pointer-events-none" aria-hidden="true"`.
- **Overflow Rule:** Always use `overflow-x: clip` (never `overflow-x: hidden`) on `body` and sticky parents so `position: sticky` continues to work.
- **Quiz Focus Rule:** `<GameRunner>` sets `setQuizActive(true)` on mount and `false` on unmount so `#scratch-canvas` automatically pauses during active timed quizzes when `pauseCanvasDuringQuiz` is enabled.

## 4. Accessibility, Modern Web Standards, RTL & Print Guardrails

- **Color Scheme Sync:** `<meta name="color-scheme" content="light dark">` in `app/layout.tsx`, `color-scheme: light | dark` synced on `<html>` by `ColorThemeProvider`, and `accent-color: hsl(var(--primary))`.
- **Scrollbars:** Standard `scrollbar-color` + `scrollbar-width: thin` with `@supports not (scrollbar-color: auto)` WebKit fallback. Never animate `scrollbar-color`.
- **WCAG Contrast & Non-Color State (1.4.1 / 1.4.3 / 1.4.11):** Maintain `>= 4.5:1` for normal text and `>= 3:1` for large text, icons, and UI borders. Never communicate status by color alone — always pair icon/symbol (`✓`, `✕`, `!`) or text badge with border/fill.
- **Pause & Reduced Motion (WCAG 2.2.2):** Keep the visible `TWITCH` toggle in `TopNavBar` and full Graphics Studio controls in `ThemeSwitcherModal`. Default boil & scratch canvas to off when `prefers-reduced-motion: reduce` matches, and keep elements visible in their final state without motion.
- **Forced Colors Mode:** Provide `@media (forced-colors: active)` border/outline fallbacks using system keywords (`CanvasText`, `Highlight`, `ButtonText`) because browsers strip `box-shadow` and gradient textures.
- **RTL, KaTeX, Mermaid & Print:** Preserve Arabic `dir="rtl"` layouts, KaTeX rendering, Mermaid `securityLevel: 'strict'` with dynamic theme sync, A4 `.print-only` ink-friendly reset (`filter: none`, `box-shadow: none`, crisp white paper / black ink), and zero native `alert()`/`confirm()`.
- **Forms & Buttons:** Always set explicit `type="button"` on non-submit `<button>` elements. Preserve `focus-ring` (`outline: 2px solid hsl(var(--primary))`, `outline-offset: 2px`).

## 5. References

- [specimen-tokens.md](./references/specimen-tokens.md) — Exact CSS variables, crosshatch gradients, SVG `<filter>` bank, cadence presets, scratch canvas rules, scrollbar, forced-colors, and print CSS.
- [theme-matrix.md](./references/theme-matrix.md) — All 12 print-edition themes, toggle pairs, archival print-ink status tokens, grade/category scales, and Mermaid theme mapping.
- [component-recipes.md](./references/component-recipes.md) — Drop-in React/Tailwind v3 recipes and protected unit-test contract checklist.
