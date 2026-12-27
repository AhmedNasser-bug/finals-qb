# Archival Scratchy Ink — 12-Theme Matrix & Semantic Palette

Every theme inherits the exact Archival Scratchy Ink grammar: crosshatched cardstock, `2px`/`2.5px` structural ink borders, `0px`-blur hard-offset shadows, `2px` archival radius, and `Playfair Display` / `Space Grotesk` / `JetBrains Mono`.

## 1. Registered Themes (4 Light + 8 Dark)

| ID | Name | Mode | Label | Surface (`--background`) | Deep Surface | Ink / Frame | Primary Accent | Toggle Pair |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `archival-parchment` *(Default)* | Archival Parchment | `light` | `ARCHIVAL / PAPER` | `#F4F1E8` (`45 36% 93%`) | `#E7E1D2` (`43 32% 86%`) | `#0D0D0C` (`60 4% 5%`) | `#E5A900` (`44 100% 45%`) | `archival-obsidian` |
| `archival-obsidian` *(Default Dark)* | Archival Obsidian | `dark` | `OBSIDIAN / INK` | `#0D0D0C` (`60 4% 5%`) | `#181715` (`40 7% 9%`) | `#F4F1E8` (`45 36% 93%`) | `#E5A900` (`44 100% 45%`) | `archival-parchment` |
| `paper-mono` | Paper Mono | `light` | `PAPER / DAYLIGHT` | `210 20% 98%` | `215 18% 92%` | `220 15% 10%` | `38 92% 42%` | `amber-phosphor` |
| `solar-parchment` | Solar Parchment | `light` | `PARCHMENT / WARM` | `38 35% 96%` | `35 28% 89%` | `30 25% 12%` | `32 90% 40%` | `solar-sepia` |
| `nordic-glacier` | Nordic Glacier | `light` | `GLACIER / ARCTIC` | `204 45% 97%` | `204 34% 90%` | `215 30% 11%` | `205 90% 42%` | `nordic-frost` |
| `amber-phosphor` | Amber Phosphor | `dark` | `AMBER / INK` | `220 15% 4.5%` | `220 12% 8.5%` | `220 10% 92%` | `43 100% 50%` | `paper-mono` |
| `cyber-emerald` | Cyber Emerald | `dark` | `CYBER / EMERALD` | `160 30% 4%` | `160 24% 8.5%` | `150 20% 92%` | `155 100% 48%` | `paper-mono` |
| `midnight-sapphire` | Midnight Sapphire | `dark` | `MIDNIGHT / SAPPHIRE` | `222 47% 4%` | `222 38% 8.5%` | `210 25% 92%` | `199 89% 48%` | `nordic-glacier` |
| `crimson-dracula` | Crimson Dracula | `dark` | `CRIMSON / VAMPIRE` | `345 35% 4%` | `345 28% 8.5%` | `345 20% 92%` | `348 90% 55%` | `paper-mono` |
| `solar-sepia` | Solar Sepia | `dark` | `SOLAR / SEPIA` | `35 30% 5%` | `35 22% 9.5%` | `35 25% 90%` | `38 92% 50%` | `solar-parchment` |
| `synthwave-neon` | Synthwave 84 | `dark` | `SYNTH / NEON` | `280 65% 4%` | `280 48% 8.5%` | `280 25% 94%` | `320 90% 58%` | `paper-mono` |
| `nordic-frost` | Nordic Frost | `dark` | `NORDIC / FROST` | `195 40% 4%` | `195 28% 8.5%` | `190 20% 92%` | `175 80% 48%` | `nordic-glacier` |

## 2. Archival Border & Shadow Contrast Rule

- **Light print editions:** `frameBorder` and `shadowInk` match the dark ink foreground (e.g., `60 4% 5%` on Archival Parchment) so cards pop crisply off parchment. `hatchPrimary` is `hsl(<ink> / 0.048)` and `hatchSecondary` is `hsl(<ink> / 0.025)`.
- **Dark print editions:** `frameBorder` uses muted-bright ink (`foreground` at ~85% or crisp tinted border `hsl(var(--border))`), and `shadowInk` uses the theme's `primary` accent (or high-contrast ink step) so `0px`-blur offset shadows stay clearly visible against dark obsidian sheets. `hatchPrimary` is `hsl(<foreground> / 0.055)` and `hatchSecondary` is `hsl(<primary> / 0.05)`.

## 3. Archival Print-Ink Semantic Status Tokens (WCAG AA)

| Token | Role | Light Print Editions | Dark Print Editions |
| --- | --- | --- | --- |
| `--status-success` | Archival Forest Green — correct, known, mastery, learning mode | `152 55% 28%` (fg `45 36% 95%`) | `152 58% 52%` (fg `60 4% 5%`) |
| `--status-danger` | Stamp Vermilion — wrong, forfeit, challenge mode, lives | `4 72% 40%` (fg `45 36% 95%`) | `4 78% 64%` (fg `60 4% 5%`) |
| `--status-warning` | Burnt Ochre — streaks, review needed, hints, caution | `32 90% 30%` (fg `45 36% 95%`, 5.45:1 on parchment) | `38 95% 58%` (fg `60 4% 5%`, 10.38:1 on obsidian) |
| `--status-info` | Blueprint Cobalt — streak shield, HTML export, telemetry | `212 72% 36%` (fg `45 36% 95%`, 6.35:1 on parchment) | `206 88% 64%` (fg `60 4% 5%`, 8.06:1 on obsidian) |

All light status inks meet `>= 4.5:1` contrast against `#F4F1E8` parchment (`success` 5.41:1, `danger` 5.90:1, `info` 6.35:1, `warning` 5.45:1). For highlighter gold (`#E5A900`), raw gold on parchment is only 1.85:1 — so on light surfaces always render gold as a **fill** (`bg-primary text-primary-foreground`, 9.22:1), paired inside an inverted stamp (`bg-foreground text-background`, 15.09–17.34:1 across all 12 themes), or as a **decorative stroke/border/underline**, and use `text-status-warning` / `text-foreground` (with a gold underline/highlight bar) for readable accent text. Always pair status colors with an icon or text label (WCAG 1.4.1).

## 4. Grade & Category Accent Tokens

Define in `:root` (light) and `[data-theme-mode="dark"]` (dark) inside `app/globals.css`, and register in `tailwind.config.ts`:

- **Grades:** `--grade-s-plus` (ochre/gold), `--grade-s` (gold-muted), `--grade-a-plus` (forest), `--grade-a` (forest-soft), `--grade-b` (cobalt), `--grade-c` (ochre), `--grade-d` (vermilion), `--grade-f` (deep crimson-ink).
- **Categories (`cat-0`..`cat-9`):** Used exclusively by `ACCENT_COLOR_PALETTES` in `lib/types/mold-types.ts` (replacing `text-cyan-400`, `text-emerald-400`, `text-purple-400`, etc.) so category badges adapt cleanly to light and dark archival themes.

## 5. Mermaid Dynamic Theme Sync (`securityLevel: 'strict'`)

`components/mold/common/mermaid-diagram.tsx` subscribes to `useColorTheme()` and reads computed CSS variables (or passes `activeTheme.tokens` + `activeTheme.mode`) into `mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', themeVariables: ... })`:
- `background`, `mainBkg`: resolved `--card`
- `secondBkg`, `clusterBkg`: resolved `--surface-deep`
- `primaryColor`: resolved `--primary` (soft tint or accent fill)
- `primaryTextColor`, `nodeTextColor`, `actorTextColor`, `signalTextColor`, `labelTextColor`: resolved `--foreground`
- `primaryBorderColor`, `nodeBorder`, `lineColor`, `actorLineColor`: resolved `--frame-border`
- `actorBorder`, `signalColor`: resolved `--primary`
- `edgeLabelBackground`: resolved `--background`
- `fontFamily`: `'JetBrains Mono', var(--font-geist-mono), monospace`
- CSS overrides inside `app/globals.css` `.mermaid-container` MUST reference `hsl(var(--...))` — never hardcoded hexes (`#4e4632`, `#1c1b1b`, `#fecc17`).
