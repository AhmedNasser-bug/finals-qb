# Archival Scratchy Ink — Specimen Tokens & CSS Engine Reference

Exact token translation from the FINALIST Archival Scratchy Ink HTML specimen into multi-theme CSS custom properties and Tailwind v3 utilities.

## 1. Core Archival Parchment Baseline (`:root` Default Light)

| Specimen Token | Hex | HSL Channel Value (`:root`) | Semantic Role |
| --- | --- | --- | --- |
| `--paper` | `#F4F1E8` | `45 36% 93%` | `--background`, `--card`, `--popover` |
| `--paper-deep` | `#E7E1D2` | `43 32% 86%` | `--surface-deep`, `--secondary`, `--muted` |
| `--ink` | `#0D0D0C` | `60 4% 5%` | `--foreground`, `--frame-border`, `--shadow-ink` |
| `--ink-muted` | `#565249` | `42 8% 31%` | `--muted-foreground` (~7.2:1 on `#F4F1E8`) |
| `--accent` | `#E5A900` | `44 100% 45%` | `--primary`, `--ring`, `--accent` |
| `--accent-bright` | `#F7C600` | `48 100% 48%` | `--primary-bright` (hover peak) |

## 2. Extended Archival CSS Variable Contract

Every `ColorThemeSpec` supplies these CSS custom properties on `document.documentElement`:

```css
/* Core shadcn / layout tokens (space-separated HSL channels for Tailwind opacity modifiers) */
--background
--foreground
--card
--card-foreground
--popover
--popover-foreground
--primary
--primary-foreground
--primary-bright          /* interactive hover peak for ink-btn-primary */
--secondary
--secondary-foreground
--muted
--muted-foreground
--accent
--accent-foreground
--destructive
--destructive-foreground
--border
--input
--ring

/* Surface & archival elevation tokens */
--panel
--panel-foreground
--panel-border
--surface
--surface-deep            /* aged cardstock recessed plane */
--surface-container
--surface-container-low
--surface-container-high
--surface-container-highest
--surface-container-lowest
--surface-bright
--surface-variant
--outline-variant
--frame-border            /* 2px / 2.5px structural ink border */
--shadow-ink              /* 0px-blur hard-offset shadow color */
--hatch-a                 /* primary -45deg crosshatch hairline color (with alpha) */
--hatch-b                 /* secondary +45deg crosshatch accent hairline (with alpha) */
--scrollbar-track

/* Semantic print-ink status tokens */
--status-success
--status-success-foreground
--status-danger
--status-danger-foreground
--status-warning
--status-warning-foreground
--status-info
--status-info-foreground

/* Radius token (tight archival cardstock) */
--radius: 0.125rem; /* 2px */
```

Note: In Tailwind v3, space-separated HSL values let `bg-primary/15` and `border-frame/40` work natively. For `--hatch-a` and `--hatch-b`, store complete CSS color strings (e.g., `rgba(13, 13, 12, 0.048)` or `hsl(60 4% 5% / 0.048)`) because they are consumed directly inside `repeating-linear-gradient(...)`.

## 3. Surface Crosshatch Textures

```css
.tex-surface,
.tex-paper {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  background-image:
    repeating-linear-gradient(-45deg, var(--hatch-a) 0 1px, transparent 1px 7px),
    repeating-linear-gradient(45deg, var(--hatch-b) 0 1px, transparent 1px 11px);
}

.tex-surface-deep,
.tex-paper-deep {
  background-color: hsl(var(--surface-deep));
  color: hsl(var(--foreground));
  background-image:
    repeating-linear-gradient(-45deg, var(--hatch-a) 0 1px, transparent 1px 6px),
    repeating-linear-gradient(45deg, hsl(var(--primary) / 0.06) 0 1px, transparent 1px 13px);
}

.tex-surface-inverted,
.tex-obsidian {
  background-color: hsl(var(--foreground));
  color: hsl(var(--background));
  background-image:
    repeating-linear-gradient(-45deg, hsl(var(--background) / 0.06) 0 1px, transparent 1px 8px),
    repeating-linear-gradient(45deg, hsl(var(--primary) / 0.06) 0 1px, transparent 1px 14px);
}

html[data-texture="off"] .tex-surface,
html[data-texture="off"] .tex-paper,
html[data-texture="off"] .tex-surface-deep,
html[data-texture="off"] .tex-paper-deep,
html[data-texture="off"] .tex-surface-inverted,
html[data-texture="off"] .tex-obsidian {
  background-image: none;
}
```

## 4. Hard-Ink Elevation & Button Press Physics

```css
.ink-frame {
  border: 2.5px solid hsl(var(--frame-border));
  box-shadow: 7px 7px 0 hsl(var(--shadow-ink));
}

.ink-frame-sm {
  border: 2px solid hsl(var(--frame-border));
  box-shadow: 4px 4px 0 hsl(var(--shadow-ink));
}

.ink-frame-inverted,
.ink-frame-dark {
  border: 2.5px solid hsl(var(--background) / 0.85);
  box-shadow: 7px 7px 0 hsl(var(--primary));
}

.ink-btn {
  border: 2px solid hsl(var(--frame-border));
  box-shadow: 4px 4px 0 hsl(var(--shadow-ink));
  transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease, color 0.14s ease;
}
.ink-btn:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 hsl(var(--shadow-ink));
}
.ink-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 1px 1px 0 hsl(var(--shadow-ink));
}

.ink-btn-primary,
.ink-btn-gold {
  background-color: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  border: 2px solid hsl(var(--frame-border));
  box-shadow: 4px 4px 0 hsl(var(--shadow-ink));
  transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;
}
.ink-btn-primary:hover,
.ink-btn-gold:hover {
  background-color: hsl(var(--primary-bright));
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 hsl(var(--shadow-ink));
}
.ink-btn-primary:active,
.ink-btn-gold:active {
  transform: translate(2px, 2px);
  box-shadow: 1px 1px 0 hsl(var(--shadow-ink));
}

.ink-btn-inverted,
.ink-btn-dark {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  border: 2px solid hsl(var(--background));
  box-shadow: 5px 5px 0 hsl(var(--primary));
  transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;
}
.ink-btn-inverted:hover,
.ink-btn-dark:hover {
  background-color: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  border-color: hsl(var(--primary));
  transform: translate(-2px, -2px);
  box-shadow: 7px 7px 0 hsl(var(--background));
}
.ink-btn-inverted:active,
.ink-btn-dark:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 hsl(var(--primary));
}

.ink-stamp {
  border: 2px solid hsl(var(--frame-border));
  border-radius: 2px;
  font-family: var(--font-mono);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.ink-input {
  border: 2px solid hsl(var(--frame-border));
  background-color: hsl(var(--card));
  color: hsl(var(--foreground));
  border-radius: 2px;
}
.ink-input:focus {
  outline: none;
  box-shadow: 4px 4px 0 hsl(var(--primary));
}

/* Graphics Settings overrides */
html[data-shadows="off"] .ink-frame,
html[data-shadows="off"] .ink-frame-sm,
html[data-shadows="off"] .ink-frame-inverted,
html[data-shadows="off"] .ink-frame-dark,
html[data-shadows="off"] .ink-btn,
html[data-shadows="off"] .ink-btn-primary,
html[data-shadows="off"] .ink-btn-gold,
html[data-shadows="off"] .ink-btn-inverted,
html[data-shadows="off"] .ink-btn-dark {
  box-shadow: none !important;
}

html[data-press="off"] .ink-btn:hover,
html[data-press="off"] .ink-btn:active,
html[data-press="off"] .ink-btn-primary:hover,
html[data-press="off"] .ink-btn-primary:active,
html[data-press="off"] .ink-btn-gold:hover,
html[data-press="off"] .ink-btn-gold:active,
html[data-press="off"] .ink-btn-inverted:hover,
html[data-press="off"] .ink-btn-inverted:active,
html[data-press="off"] .ink-btn-dark:hover,
html[data-press="off"] .ink-btn-dark:active {
  transform: none !important;
}
```

## 5. Two-Tier SVG Displacement Filter Bank (Exact Specimen Values)

Mount ONCE inside `<InkAtmosphereLayer />` in `app/providers.tsx`. NEVER use `display: none`.

```html
<svg width="0" height="0" class="fixed pointer-events-none" aria-hidden="true">
  <defs>
    <!-- Tier 1: .ink-boil (scale 1.9–2.5) -->
    <filter id="ink-boil-0" x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="3" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.0" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="ink-boil-1" x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="19" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="ink-boil-2" x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="2" seed="47" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.9" xChannelSelector="R" yChannelSelector="G" />
    </filter>

    <!-- Tier 2: .ink-boil-twitch (scale 3.6–4.8) -->
    <filter id="ink-twitch-0" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.042" numOctaves="3" seed="7" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="4.0" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="ink-twitch-1" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.042" numOctaves="3" seed="31" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="4.8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="ink-twitch-2" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.042" numOctaves="3" seed="83" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.6" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
</svg>
```

CSS selector matrix (driven by `html[data-boil]`, `html[data-boil-tier]`, `html[data-boil-frame]`):
- `data-boil="on"` + `data-boil-tier="full"` (or `"subtle"`): `.ink-boil` maps to `#ink-boil-0..2`.
- `data-boil="on"` + `data-boil-tier="full"`: `.ink-boil-twitch` maps to `#ink-twitch-0..2`.
- `data-boil="on"` + `data-boil-tier="subtle"`: `.ink-boil-twitch` downgrades to `#ink-boil-0..2`.
- `data-boil="off"` OR `data-boil-tier="static"` OR `@media (prefers-reduced-motion: reduce)` OR `@media print`: `filter: none !important`.

## 6. Cadence Presets & Scratch Canvas Rules

| Preset | Interval | Label | Scratch Density |
| --- | --- | --- | --- |
| `still` | `180ms` | `180MS · STILL` | 18 dust specks, rare scratch (`> 0.55`) |
| `study` | `135ms` | `135MS · STUDY` | 18 dust specks, rare scratch (`> 0.55`) |
| `cram` | `88ms` | `88MS · CRAM!` | 34 dust specks, frequent scratch (`> 0.25`) |

`#scratch-canvas`:
- `position: fixed; inset: 0; pointer-events: none; z-index: 70; opacity: 0.4;`
- `mix-blend-mode: multiply` in light mode; `mix-blend-mode: screen` (with low alpha strokes) in dark mode so dust stays subtle and legible on dark obsidian surfaces.
- DPR capped at `Math.min(window.devicePixelRatio || 1, 1.25)` (`1` on `pointer: coarse`).
- Auto-clears and cancels `requestAnimationFrame` when ANY of: `!settings.scratchCanvas`, `!settings.boilEnabled`, `settings.boilTier === "static"`, `prefersReducedMotion`, or `(quizActive && settings.pauseCanvasDuringQuiz)`.

## 7. Torn-Paper Hinge Divider & Accordion

```css
.hinge-divider {
  width: 100%;
  height: 24px;
  display: block;
  margin-top: -22px;
  position: relative;
  z-index: 20;
}

.faq-content {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.faq-item[data-open="true"] .faq-content {
  grid-template-rows: 1fr;
}
.faq-inner {
  overflow: hidden;
}
```

## 8. Scrollbar, Forced Colors & Print Rules

```css
/* Standard scrollbar-color (NEVER animate scrollbar-color) */
:root {
  --scrollbar-thumb: hsl(var(--primary));
  --scrollbar-track: hsl(var(--surface-deep));
  scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
  scrollbar-width: thin;
  accent-color: hsl(var(--primary));
}

@supports not (scrollbar-color: auto) {
  * { scrollbar-width: auto; }
  ::-webkit-scrollbar { width: 9px; height: 9px; }
  ::-webkit-scrollbar-track { background: hsl(var(--surface-deep)); }
  ::-webkit-scrollbar-thumb {
    background: hsl(var(--primary));
    border: 2px solid hsl(var(--frame-border));
  }
}

@media (forced-colors: active) {
  .ink-frame, .ink-frame-sm, .ink-frame-inverted, .ink-btn, .ink-btn-primary, .ink-input {
    border-color: CanvasText !important;
    box-shadow: none !important;
  }
  .focus-ring:focus-visible {
    outline: 2px solid Highlight !important;
  }
}

@media print {
  #scratch-canvas, .ink-filter-bank { display: none !important; }
  .ink-boil, .ink-boil-twitch { filter: none !important; }
  .tex-surface, .tex-surface-deep, .tex-surface-inverted,
  .tex-paper, .tex-paper-deep, .tex-obsidian {
    background-image: none !important;
  }
}
```
