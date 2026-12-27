# Archival Scratchy Ink — Component Recipes & Test Contract Guide

Drop-in React + Tailwind v3 recipes aligned with `app/globals.css`, `tailwind.config.ts`, and existing repository test contracts.

## 1. Buttons

Always pass `type="button"` on non-submit buttons and include `focus-ring`.

```tsx
{/* Primary CTA */}
<button
  type="button"
  className="ink-btn-primary rounded-sm px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] focus-ring"
>
  Initialize Session →
</button>

{/* Secondary archival button */}
<button
  type="button"
  className="ink-btn bg-card text-foreground rounded-sm px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-secondary focus-ring"
>
  Secondary Action
</button>

{/* Inverted surface CTA (for dark/inverted panels) */}
<button
  type="button"
  className="ink-btn-inverted rounded-sm px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] focus-ring"
>
  Open Modal
</button>
```

## 2. Cards, Panels & Stamps

```tsx
{/* Standard archival card */}
<div className="ink-frame bg-card text-foreground rounded-sm p-5 sm:p-6">
  <span className="ink-stamp inline-block bg-foreground text-background px-2.5 py-0.5 text-[10px]">
    // SECTION 01
  </span>
  <h2 className="font-serif font-black text-2xl sm:text-3xl leading-tight mt-3">
    Heading Copy
  </h2>
  <p className="font-sans text-sm text-muted-foreground leading-relaxed mt-2">
    Supporting description in Space Grotesk.
  </p>
</div>

{/* Tilted accent stamp (Tier 1 boil allowed here) */}
<span className="ink-stamp inline-block bg-primary text-primary-foreground px-2.5 py-0.5 text-[10px] -rotate-1 ink-boil">
  S+ MASTERY
</span>
```

## 3. Quiz Option Row States (WCAG 1.4.1 Non-Color-Only)

Never apply `.ink-boil` or `.ink-boil-twitch` to question stems, options, KaTeX, or Mermaid diagrams.

```tsx
// Unselected: "border-2 border-frame/40 bg-card hover:border-frame hover:bg-secondary"
// Selected:   "border-2 border-frame bg-primary/20 shadow-ink-sm font-semibold"
// Revealed Correct: "border-2 border-status-success bg-status-success/15 text-foreground" (+ Check icon / "✓")
// Revealed Wrong:   "border-2 border-status-danger bg-status-danger/15 text-foreground" (+ X icon / "✕")
// Revealed Other:   "border-2 border-border/50 bg-secondary/40 text-muted-foreground"
```

## 4. Study Map / Memory Heatmap Cells

```tsx
// Known:  "bg-foreground text-background border border-frame"  -> "✓"
// Review: "bg-primary text-primary-foreground border border-frame font-bold" -> "!"
// Unseen: "bg-card text-muted-foreground border border-frame/50" -> cell index / label
```

## 5. Hard-Ink Modal Pattern

Preserve `role="dialog"`, `aria-modal="true"`, `tabIndex={-1}`, mount focus, Escape dismissal, and Tab/Shift+Tab focus trap:

```tsx
<div
  ref={modalRef}
  tabIndex={-1}
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  className="fixed inset-0 z-50 flex items-center justify-center p-4 ink-modal-backdrop backdrop-blur-sm outline-none"
>
  <div className="ink-frame tex-surface w-full max-w-lg rounded-sm p-6">
    <div className="flex items-start justify-between gap-4 border-b-2 border-frame pb-3">
      <h2 id="modal-title" className="font-serif font-black text-2xl text-foreground">
        Title
      </h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close dialog"
        title="Close dialog (Esc)"
        className="ink-btn bg-card text-foreground px-2.5 py-1 font-mono text-xs font-bold rounded-sm focus-ring"
      >
        ESC
      </button>
    </div>
    {/* body */}
  </div>
</div>
```

## 6. Toast Pattern (`aria-live="polite"`)

```tsx
<div
  role="status"
  aria-live="polite"
  className="bg-foreground text-background border-2 border-primary shadow-ink-accent px-4 py-3 rounded-sm font-mono text-xs flex items-center gap-2.5"
>
  <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
  <span>{message}</span>
</div>
```

## 7. Protected Unit-Test Contract Checklist

When migrating navigation components, **DO NOT break these exact literal assertions**:

- `lib/navigation/top-nav-responsive.test.ts` on `components/mold/home/top-nav-bar.tsx`:
  - `px-3 sm:px-6`
  - `aria-controls="mobile-top-nav-drawer"`
  - `aria-expanded={mobileMenuOpen}`
  - `sm:hidden`
  - `id="mobile-top-nav-drawer"`
  - Labels inside drawer: `AUDIO`, `THEME`, `PALETTES`, `LAYOUT`, `IMPORT JSON`, `ANALYTICS LAB`, `USER GUIDE & STRATEGIES`, `SUBMIT FEEDBACK`
  - Listeners: `e.key === "Escape"`, `handleClickOutside`
- `lib/navigation/feedback-nav.test.ts` on `top-nav-bar.tsx` and `side-nav-bar.tsx`:
  - URL: `https://docs.google.com/forms/d/1LrdMb8QiGbB01tDw6DJd-tQl_ix3ldxaSND-4vkKJJc/edit`
  - `target="_blank"`, `rel="noopener noreferrer"`
  - `FEEDBACK` + `aria-label=` in `top-nav-bar.tsx`
  - `FEEDBACK FORM` in `side-nav-bar.tsx`
- `lib/themes/theme-registry.test.ts`:
  - Update expectations cleanly in Wave 1 Task 1 to verify 12 themes, `DEFAULT_THEME_ID === 'archival-parchment'`, `DEFAULT_DARK_THEME_ID === 'archival-obsidian'`, all archival tokens present, and exact toggle pairings.
