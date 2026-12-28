# FINALIST Archival Scratchy Ink — Token & Refactor Translation Map

Translation matrix from legacy MOLD V2 dark-terminal patterns AND raw Archival hex codes to dynamic, theme-responsive HSL CSS variable semantic tokens across all **12 registered themes** (4 light print editions + 8 dark print editions).

---

## 1. Core Principles

1. **Strict Semantic Variables:** Every surface, border, shadow, hatch, text, and status color must adapt across all 12 themes (`archival-parchment` default light, `archival-obsidian` default dark, plus the 10 print-edition themes).
2. **No Raw Hex Codes in Components or Routes:** Neither legacy dark hexes (`#fecc17`, `#07080a`, `#101115`) nor raw archival hexes (`#F4F1E8`, `#E7E1D2`, `#0D0D0C`, `#E5A900`) may appear in component classNames, inline styles, or SVG attributes.
3. **No Literal `text-white`, `text-black`, or `bg-black`:** Use `text-foreground`, `text-background`, `text-primary-foreground`, `bg-background`, `bg-foreground`, or `bg-card`. (Exception: ink-friendly `@media print` `.print-only` sheet rules.)
4. **No Static Tailwind Color Scales:** Replace `zinc-*`, `slate-*`, `gray-*`, `neutral-*`, `stone-*`, `amber-*`, `emerald-*`, `red-*`, `orange-*`, `blue-*`, `sky-*`, `cyan-*`, `violet-*`, `purple-*`, `rose-*`, `teal-*`, `indigo-*`, `pink-*`, `yellow-*`, `green-*`, `lime-*`, `fuchsia-*` with semantic tokens.
5. **No Legacy Terminal Utilities or Blurred Glows:** Replace `scanlines`, `border-glow*`, `cta-gradient`, `input-hud`, `ghost-border`, and `rgba(...)` shadows with Archival Scratchy Ink primitives.

---

## 2. Direct Translation Matrix

| Legacy / Raw Pattern | Semantic Archival Token / Utility | Role / Context |
| --- | --- | --- |
| `bg-[#07080a]`, `bg-[#0d0e11]`, `bg-[#F4F1E8]` | `bg-card` / `bg-background` | Primary parchment/card surface |
| `bg-[#101115]`, `bg-[#111215]`, `bg-[#1b1b1f]` | `bg-panel` | Elevated containers, navbars, sidebars, modal sheets |
| `bg-[#E7E1D2]`, `bg-[#2a2a2a]`, `bg-[#121318]` | `bg-surface-deep` / `bg-secondary` | Recessed cardstock, hover states, chips |
| `text-[#0D0D0C]`, `text-white`, `text-zinc-300` | `text-foreground` | Primary ink copy and headings |
| `text-[#565249]`, `text-[#a4acba]`, `text-zinc-400`, `text-zinc-500` | `text-muted-foreground` | Secondary copy, telemetry labels, hints |
| `placeholder:text-zinc-600` | `placeholder:text-muted-foreground/60` | Input placeholders |
| `text-black` (on primary CTA/badge) | `text-primary-foreground` | High-contrast ink on accent fills |
| `bg-[#0D0D0C]` / `text-[#F4F1E8]` (inverted stamp/toast) | `bg-foreground text-background` | High-contrast inverted stamps and toasts |
| `text-[#fecc17]`, `text-[#E5A900]`, `text-amber-*` | `text-primary` | Dynamic theme accent ink |
| `bg-[#fecc17]`, `bg-[#E5A900]`, `bg-amber-*` | `bg-primary` | Primary accent fill |
| `bg-[#F7C600]` | `bg-primary-bright` | Hover peak for accent buttons |
| `border-[#fecc17]`, `border-[#E5A900]` | `border-primary` | Active selection border |
| `border-[#0D0D0C]`, `border-zinc-700`, `border-zinc-800` | `border-frame` / `border-border` | Structural `2px`/`2.5px` ink borders |
| `text-[#4ae176]`, `text-emerald-*`, `bg-emerald-*` | `text-status-success`, `bg-status-success` | Archival Forest Green (correct/known/learning) |
| `text-[#930013]`, `text-[#ff4d4d]`, `text-red-*`, `text-rose-*` | `text-status-danger`, `bg-status-danger` | Stamp Vermilion (wrong/danger/challenge) |
| `text-orange-*`, `bg-orange-*` | `text-status-warning`, `bg-status-warning` | Burnt Ochre (streaks/review/caution) |
| `text-cyan-*`, `text-sky-*`, `text-blue-*`, `text-teal-*` | `text-status-info`, `bg-status-info` | Blueprint Cobalt (shield/info/HTML export) |
| `text-purple-*`, `text-violet-*`, `text-indigo-*` | `text-cat-*` / `text-primary` | Deterministic category accents |
| `scanlines` | `.tex-surface` / `.tex-surface-deep` / `.tex-surface-inverted` | Crosshatched cardstock planes |
| `border-glow`, `border-glow-danger`, `border-glow-success` | `.ink-frame` / `.ink-frame-sm` / `shadow-ink` | `0px`-blur hard-offset elevation |
| `cta-gradient` | `.ink-btn-primary` | Hard-ink tactile primary CTA |
| `input-hud` | `.ink-input` | Hard-ink bordered input with offset focus |
| `ghost-border` | `border-2 border-border` | Explicit ink boundary (WCAG 1.4.11) |
| `shadow-[0_0_..._rgba(...)]` | `shadow-ink` / `shadow-ink-sm` / `shadow-ink-accent` | Zero-blur hard-offset shadows |
| `fill="#E5A900"`, `stroke="#0D0D0C"` | `currentColor` or `hsl(var(--primary|foreground|background))` | Theme-adaptive inline SVGs |

---

## 3. Registered Theme Token Contract (`lib/themes/theme-types.ts`)

Base tokens: `background`, `foreground`, `card`, `cardForeground`, `popover`, `popoverForeground`, `primary`, `primaryForeground`, `secondary`, `secondaryForeground`, `muted`, `mutedForeground`, `accent`, `accentForeground`, `destructive`, `destructiveForeground`, `border`, `input`, `ring`, `panel`, `panelForeground`, `panelBorder`, `surfaceContainer`, `surfaceContainerLow`, `surfaceContainerHigh`.

Extended archival tokens: `primaryBright`, `surfaceDeep`, `frameBorder`, `shadowInk`, `hatchPrimary`, `hatchSecondary`, `scrollbarTrack`, `statusSuccess`, `statusSuccessForeground`, `statusDanger`, `statusDangerForeground`, `statusWarning`, `statusWarningForeground`, `statusInfo`, `statusInfoForeground`.
