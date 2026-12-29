---
name: jules-daily-ux-optimizer
description: GLOBAL UX OPTIMIZATION SKILL. Daily agent skill that scans the codebase across subdirectories (home/, game/, achievement/, subject/, flashcard/), identifies UX improvement opportunities (shortcuts, intuitive tooltips, visual decluttering, feature bundling, color coding, and extensible delight), and implements non-breaking user experience enhancements. Deduplicates via .Jules/ux-registry.json, respects .Jules/palette.md learnings, and ensures 100% test suite compliance. Trigger whenever asked to "optimize user experience", "daily ux agent", "jules ux optimizer", "add UX shortcuts", "declutter UI", "improve tooltips", or "run daily UX pass".
allowed-tools:
  - run_command
  - view_file
  - replace_file_content
  - multi_replace_file_content
  - write_to_file
  - grep_search
  - list_dir
---

# Daily User Experience Optimization Agent Protocol (`jules-daily-ux-optimizer`)

An autonomous, self-learning agent protocol for daily user experience enhancement across the MOLD V2 codebase.

---

## 1. TRIGGER & SCOPE CONDITIONS

MUST be triggered whenever the user or system requests daily UX optimization, UI decluttering, tooltip enhancements, or shortcut additions.

---

## 2. DEDUPLICATION & LEDGER AUDIT

Before writing code:
1. Inspect `.Jules/ux-registry.json` using `view_file`.
2. Inspect `.Jules/palette.md` for historical design rules.
3. Verify the target feature is NOT already present in `ux-registry.json`.

---

## 3. 5-TIER UX TAXONOMY (OPEN-ENDED & EXTENSIBLE)

The priority taxonomy provides baseline guidance, but **the agent is NOT limited to these 5 categories**. The agent is encouraged to discover and implement ANY creative, non-breaking UX innovation (e.g. animation polish, drag-and-drop, export tools, offline badges, smart search):

1. **Tier 1: Quick Action Shortcuts**: One-tap quick import buttons, in-game option hotkeys (`[1-4]`), speedrun launchers (`[1-7]`), parameter reset presets (Default/Mastery/Reset), and global keyboard bindings (`/`, `Esc`).
2. **Tier 2: Intuitive Tooltips & Micro-Labels**: Descriptive desktop `title` tooltips, full-sentence `aria-label`s on acronym buttons, `aria-busy` loading indicators.
3. **Tier 3: Visual Decluttering & Hierarchy**: Collapsible setup panels, hierarchy spacing, removing visual noise, and progressive disclosure.
4. **Tier 4: Smart Feature Bundling**: Logical grouping of challenge vs learning modes, cohesive stat tickers, and category search filters.
5. **Tier 5: Accessible Color Coding & WCAG Ergonomics**: Tailwind HSL semantic design tokens (`bg-background`, `text-primary`), focus rings (`focus-visible`), and minimum 44px–48px mobile touch targets.
6. **Extensible Category**: Any additional non-breaking UX enhancement that adds peace of mind, speed, or visual delight.

---

## 4. AUTHORITATIVE RUBRIC & MODULAR DIRECTORY MAP

Always read [`.agents/skills/finalist-daily-audit-rubric/SKILL.md`](finalist-daily-audit-rubric/SKILL.md) and `AhmedNasser-bug/finals-qb-knowledge/ledger/error-ledger.md` first — it is the single authoritative contract for Question UI (Calm Tactile Archival Sheet), Achievements, WCAG 2.2 AA, and the 10-category Error Ledger.

Current modular directory map (never reference retired `question-card-blocks.tsx` or `question-card-components.tsx`):
- `components/mold/home/`: `hero-header.tsx`, `action-hub.tsx`, `mode-selector.tsx`, `setup-panel.tsx`, `setup-panel-blocks.tsx`, `performance-table.tsx`, `bottom-mobile-nav.tsx`, `add-questions-wizard.tsx`
- `components/mold/roadmap/`: `roadmap-home-view.tsx`, `roadmap-top-bar.tsx`, `roadmap-tour-dialog.tsx`, `roadmap-bottom-dock.tsx`, `roadmap-world-svg.tsx`, `roadmap-node-bubble.tsx`
- `components/mold/game/`: `game-runner.tsx`, `game-header.tsx`, `game-progress-bar.tsx`, `game-hud-mobile.tsx`, `game-hud-desktop.tsx`, `game-footer.tsx`, `question-card-builder.tsx`, `question-card-option.tsx`, `question-card-visuals.tsx`, `question-card-footer.tsx`, `question-card-variants.tsx`, `use-question-visuals.ts`, `use-hint-timers.ts`, `use-game-keyboard.ts`, `survival-stress-bar.tsx`, `flashcard-session.tsx`, `results-screen.tsx`
- `components/mold/guide/`: `guide-page-content.tsx`, `guide-nav-bar.tsx`, `guide-sidebar.tsx`, `guide-sections.tsx` (barrel) + `sections/`
- `components/mold/analytics/`: `analytics-dashboard.tsx` + `dashboard/`, `pedagogical-study-panel.tsx`, `achievement-effectiveness-card.tsx`
- `components/mold/achievement/`: `achievement-gallery.tsx`, `achievement-toast.tsx`
- `components/mold/subject/`: `subject-importer.tsx`, `subject-selector.tsx`, `encyclopedia-overlay.tsx`
- `components/mold/flashcard/`: `flashcard-screen.tsx`
- `lib/subject/`: `subject-persistence.ts` (barrel) + `persistence/`, `subject-sharing.ts` (barrel) + `sharing/`

---

## 5. IMPLEMENTATION, SCHEDULES & VERIFICATION

- **Daily Audit (`03:00 Africa/Cairo`):** Opens 1–2 non-breaking improvements as a review PR (`automation/daily-audit-YYYYMMDD`). NEVER push directly to `main`.
- **Bidaily PR Triage (`05:00 Africa/Cairo`):** Compares open PRs, deduplicates repeats, resolves conflicts, merges green PRs, updates the 10-category Error Ledger, and escalates repeat patterns into the Daily Audit prompt.

1. **Implement UI Changes**: Keep presentation files `<300 LOC`, ensure zero breaking changes to data contracts (`GameState`, `RunRecord`, `FullSubjectData`, `QuestionCard.*`), zero hardcoded styles, zero robot-speak, and `>=44×44px` mobile targets.
2. **Execute Full Verification Gate** (`pnpm` only, `;` chaining only):
   ```bash
   set -e ; python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict ; pnpm lint ; pnpm test ; rm -rf .next ; pnpm build
   ```
   Must pass with 0 violations, 0 TS errors, 100% passing tests (`fail 0`), and clean production build.
3. **Update Ledger Files**:
   - Append completed feature record to `.Jules/ux-registry.json` and increment `totalFeaturesImplemented`.
   - Append operational learning to `.Jules/palette.md` and the 10-category Error Ledger in `AhmedNasser-bug/finals-qb-knowledge/ledger/error-ledger.{json,md}`.

---

## 6. COMPLETION REPORT

Output a structured summary detailing:
- Implemented UX features & category.
- Components touched.
- Verification gate results.
- Ledger update confirmation.
