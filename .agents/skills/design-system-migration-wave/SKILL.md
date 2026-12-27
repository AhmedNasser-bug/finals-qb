---
name: design-system-migration-wave
description: >-
  Deterministic wave-execution protocol for migrating batches of components and routes in finals-qb to the Archival Scratchy Ink design system with zero hardcoded style violations, preserved accessibility, and green tests.
---

# Design System Migration Wave Protocol

Use this runbook whenever migrating a wave or batch of files from legacy MOLD V2 terminal styles to the **FINALIST — Archival Scratchy Ink** design system.

## Prerequisites

- Read [`.agents/skills/archival-ink-design-system/SKILL.md`](../archival-ink-design-system/SKILL.md) and its references (`specimen-tokens.md`, `theme-matrix.md`, `component-recipes.md`).
- Use `pnpm` ONLY (never `npm`, `yarn`, or `bun`).
- Chain shell commands with `;` (never `&&`).

## Step-by-Step Wave Execution

### 1. Audit Target Files
Run the upgraded triage scanner strictly on the wave's files before editing:
```bash
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py <file1> <file2> ...
```
Also check for any unit tests that inspect the target files (`rg -l "<filename>" lib/`).

### 2. Migrate & Eradicate Hardcoded Styles
For each target file:
1. **Replace legacy MOLD V2 terminal classes:**
   - `scanlines` → `.tex-surface` / `.tex-surface-deep` / `.tex-surface-inverted` (or remove decorative overlay div).
   - `border-glow`, `border-glow-danger`, `border-glow-success` → `.ink-frame`, `.ink-frame-sm`, or semantic `border-2 border-primary` / `border-status-*`.
   - `cta-gradient` → `.ink-btn-primary`.
   - `input-hud` → `.ink-input`.
   - `ghost-border` → `border-2 border-border`.
   - `font-display` → `font-serif` (display headings, question stems, card titles) or `font-mono` (HUD telemetry labels).
2. **Replace every hardcoded color, static scale, literal white/black, and `rgba(...)` shadow:**
   - Consult [`.agents/skills/hardcoded-styles-triage/references/token-map.md`](../hardcoded-styles-triage/references/token-map.md).
   - Never introduce raw `#F4F1E8`, `#0D0D0C`, `#E5A900`, `zinc-*`, `emerald-*`, `amber-*`, `red-*`, `text-white`, or `bg-black`.
3. **Apply Archival Ink-Boil restraint:**
   - Keep question copy, answer options, inputs, tables, KaTeX math, and Mermaid diagrams **static**.
   - Use `.ink-boil` only on logo marks, torn dividers, tilted stamps, and minor decorative accents; `.ink-boil-twitch` only on hero underlines/illustrations.
4. **Preserve every engineering invariant:**
   - `type="button"` on all non-submit `<button>` elements.
   - `focus-ring`, `aria-label`, `title`, `aria-pressed`, `aria-busy`, `aria-hidden="true"` on decorative icons, `role="status"`/`aria-live="polite"` on dynamic text.
   - Modal focus traps (`tabIndex={-1}`, mount focus, `Escape`, `Tab`/`Shift+Tab`).
   - All keyboard hotkeys (`1–4`, `A–D`, `Enter`, `Space`, `H`, `R`, `M`, `/`, `Esc`).
   - `isomorphic-dompurify` XSS sanitization, Mermaid `securityLevel: 'strict'`, Arabic RTL (`dir="rtl"`), KaTeX math, and A4 `.print-only` readability.
   - Keep presentation components focused (<300 LOC when decomposing large touched files cleanly without breaking exported symbols).

### 3. Strict Verification Gate
```bash
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict <file1> <file2> ...
pnpm lint ; pnpm test
```
Every check MUST pass with **0 violations**, **0 TypeScript errors**, and **0 test failures**.

### 4. Update Ledger & Commit
1. Append the wave/batch summary to `.agents/triages/hardcoded-styles-registry.json`.
2. Commit only the wave's files with a clear conventional commit message (`style(archival-ink): migrate <wave-name>`).
