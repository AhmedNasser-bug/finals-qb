---
name: finalist-daily-audit-rubric
description: Authoritative daily audit, UX/game-feel, accessibility, modular architecture, and PR-triage rubric for FINALIST (finals-qb). Use whenever running the daily 03:00 Africa/Cairo non-breaking audit PR, the bidaily 05:00 Africa/Cairo PR comparison/merge/error-ledger loop, or reviewing changes to the Question UI, Roadmap, Achievements, Guide, or >300 LOC modules.
---

# FINALIST Daily Audit & Quality Rubric (`finalist-daily-audit-rubric`)

Single source of truth for automated daily audits (`03:00 Africa/Cairo`), bidaily PR triage/merge loops (`05:00 Africa/Cairo`), and human/agent reviews on `AhmedNasser-bug/finals-qb`. Always pair with [`AGENTS.md`](../../../AGENTS.md) and the mirrored Knowledge Hub repo [`AhmedNasser-bug/finals-qb-knowledge`](https://github.com/AhmedNasser-bug/finals-qb-knowledge).

---

## 1. Calm Tactile Archival Sheet — Question UI Rubric (Variant E Winner)

Grounded in Round 1 (A/B/C/D) and Round 2 (E) 6-persona evaluations (`WTLX 73.72 -> 19.44`, Rubric `2.63 -> 8.29/10`; agent-simulated cognitive-walkthrough estimates, validate empirically via `/analytics` Study Lab):

1. **Single-Row Mobile Header (`<= 96px` target, measured `83px`):**
   - Left: labeled `Quit` button (`min-h-[44px] min-w-[44px]`, icon + `aria-label="Quit session"`), `1 / N` + truncated category (hide category on `<md` when lives hearts are active).
   - Right: lives hearts (Survival/Hardcore only, `role="img"`), countdown/elapsed timer (timed/Survival only — hidden in untimed Practice), `×N` streak pill (`streak > 0`), and `Review (n)` button (never `[DECK]`).
   - Progress track: sleek `h-2` segmented bar (`role="progressbar"`) + stable-width explicitly labeled **`Shield N/5`** / **`Shield ON`** rail (`100%` fill when active — NEVER modulo wrap back to 20% and NEVER blink away on streak 0).
2. **Above-the-Fold 4-Option Fit (`375×812`):**
   - On standard non-diagram questions, all 4 `[role="radio"]` horizontal option rows MUST end above `y = 812` (verified `bottom = 560.75px`).
   - Compact horizontal rows (`min-h-[48px]`, `text-start`, `A–D` square badge, desktop-only `[1]`–`[4]` keycap hints via `hidden sm:inline-flex`). Auto-fallback desktop options from 2-col to 1-col when `hasDiagram && !diagramBelow` or any option has `$$` / `>= 60` chars.
3. **Zero-CLS 28px Metadata / Verdict Slot:**
   - Pre-reveal: `Difficulty · Multiple Choice` + accuracy `%` deferred until Q3 in untimed `practice` (Q1 otherwise) — NEVER premature `—`, `READY`, or `MASTERY_TELEMETRY`.
   - Post-reveal: swaps cleanly into the same `min-h-[28px]` slot (`✓ Correct · ×N` or `✕ Not quite`) using a single `aria-live="polite"` announcement.
4. **Kao (2020) Medium–High Inverted-U Juice Ceiling:**
   - Resting options stay calm and shadow-free (`border-border bg-card`). Selected option lifts cleanly (`ink-btn bg-primary/15`).
   - Wrong-answer shake (`animate-ink-wrong`) is scoped **strictly to the wrong option button** — NEVER shake the stem, diagram, or card frame.
   - Milestone stamps/ticks fire **only** on rare streaks (`3, 5, 8, 10`, then every `+5` from `15`) — NEVER center-card confetti bursts over reading copy or every-answer popups.
   - Zero `animate-pulse` on readable study text; full `prefers-reduced-motion: reduce` neutralization.
5. **Footer & Opt-In Correct-Only `Auto-next`:**
   - Fixed-height primary row (`Pick an Answer` → `Check <A–D>` → `Next Question →` / `See Results →`); zero row-wrap jump when `Hint`/`Skip` hide post-reveal.
   - `Skip` and every interactive mobile control MUST satisfy `>=44×44px` (`min-h-[44px] min-w-[44px]`).
   - Opt-in `Auto-next` toggle (`aria-pressed`, fixed label `"Auto-next"`, persisted under `finalist_quiz_auto_next`) advances `1100ms` after **correct** answers ONLY and cancels immediately on toggle-off, manual Next/Skip, Hint, Review open, wrong answer, or unmount.
6. **Zero Legacy Robot-Speak:**
   - Ban learner-facing strings: `CHALLENGE_ID`, `MASTERY_TELEMETRY`, `CURRENT_PERFORMANCE`, `OPTION_01`, `SUBMIT_SEQUENCE`, `CONTINUE_SESSION`, `VIEW_RESULTS`, `SYSTEM_EXPLANATION`, `SYSTEM_HINT`, `VISUAL_SPECIMEN_PANEL`, `[DECK]`, `WAITING_FOR_INPUT`, `READY_TO_SUBMIT`, `MOLD V2`.
7. **STEM, Arabic/RTL & Keyboard Hardening:**
   - `leading-relaxed` on stems, options, and explanations (`text-sm`); `dir="auto"` + `border-s-4` + `text-start` on prose; `dir="ltr"` + `overflow-x-auto` on Mermaid/KaTeX visual panels; `securityLevel: 'strict'` on Mermaid; `isomorphic-dompurify` on all HTML renders.
   - Keyboard handler (`use-game-keyboard.ts`) MUST ignore `ctrlKey`/`metaKey`/`altKey` combinations and skip `Enter`/`Space` hijacking when focus is on `BUTTON`, `A`, `SELECT`, or `[role="button"]`.

---

## 2. Achievements, Secrets & Pedagogical Analytics Rubric

1. **Always-Present Defaults + Secrets:** `mergeSubjectWithDefaults()` guarantees decks with `achievements: []` get the 6 universal defaults + 3 secret achievements (`secret-night-owl`, `secret-flawless-speed`, `secret-comeback-shield`), and non-empty decks without secrets gain the 3 secrets with cryptic `teaser` riddles.
2. **Root-Mounted Surviving Toasts:** `<GlobalAchievementToasts />` lives inside `<AchievementProvider>` in `app/providers.tsx` so unlock toasts (including `"Secret Unlocked"` stamp + `"Next secret: ..."` teaser) survive `GameRunner` / `FlashcardSession` unmounts. Keep `ToastLayer` outermost in `GameRunner` (Rules of Hooks).
3. **Anti-Cheese & Stale-State Safety:** Store `conditionsRef` alongside state; enforce minimum-answered gate ONLY when `state.questions.length > 0`; never let flashcard flips increment quiz streak achievements; fire `onMidRunProgress` once per streak value.
4. **Zero-PII Effectiveness Telemetry:** Emit `achievement_unlocked` (`achievementId`, `isSecret`, `mode`) and `achievement_gallery_opened` with zero PII, rendered in `<AchievementEffectivenessCard />` inside `/analytics`.
5. **Surface Discovery:** Keep Achievements mentioned in the onboarding Roadmap tour and accessible via the `Trophies` dock button (`>=44×44px` on mobile) and documented in `/guide`.

---

## 3. Modular Folder Architecture Rubric (Rule #35)

- **Threshold:** Any source file exceeding `300 LOC` is flagged for pure refactor separation (never mixed with UI/feature changes — Rule `#34`).
- **Target Pattern:** Sibling folder of focused `<200 LOC` sub-modules behind a thin `<35 LOC` barrel file at the original path using explicit `.ts` / `.tsx` sibling exports so `node --experimental-strip-types --import ./test-runner.mjs` continues passing unchanged.
- **Canonical Modular Packages:**
  - `components/mold/game/*` (`game-header`, `game-progress-bar`, `game-hud-mobile`, `game-hud-desktop`, `game-footer`, `question-card-builder`, `question-card-option`, `question-card-visuals`, `question-card-footer`, `question-card-variants`, `use-question-visuals`, `use-hint-timers`, `use-game-keyboard`, `survival-stress-bar`, `flashcard-session`)
  - `components/mold/roadmap/*` (`roadmap-home-view`, `roadmap-top-bar`, `roadmap-tour-dialog`, `roadmap-bottom-dock`, ...)
  - `components/mold/guide/sections/*` (barrel: `components/mold/guide/guide-sections.tsx`) + `guide-nav-bar.tsx`, `guide-sidebar.tsx`
  - `components/mold/analytics/dashboard/*` (container: `analytics-dashboard.tsx`) + `achievement-effectiveness-card.tsx`
  - `lib/subject/persistence/*` (barrel: `lib/subject/subject-persistence.ts`; keep `auto-fix.ts` strictly decoupled from pure `validator.ts`)
  - `lib/subject/sharing/*` (barrel: `lib/subject/subject-sharing.ts`)
- **Scroll-Safe `.ink-frame` (Rule #28):** Never put `overflow-x-auto`/`overflow-y-auto` directly on `.ink-frame` or `.ink-frame-sm`.
- **Zero Inline `<style>` (Rule #32):** Define all `@keyframes` exclusively in `app/globals.css`.

---

## 4. WCAG 2.2 AA & Design Token Rubric

- `triage_styles.py --strict` MUST print `Total Violations: 0 across 0 files`.
- Dedicated `--status-*-foreground` tokens for all status badges across all 12 print editions.
- Minimum `>=44×44px` interactive controls on `<sm:` (`375×812`); `scrollWidth <= innerWidth` at `375×812` and `1280×800`.
- Zero hydration flashes (sync cohort/prefs/tour init + pre-paint dark script + `router.push`).

---

## 5. 10-Category Error Ledger & Prompt-Escalation Protocol

Maintained in `AhmedNasser-bug/finals-qb-knowledge/ledger/error-ledger.{json,md}`:

1. `HARDCODED_STYLES_AND_THEME`
2. `A11Y_TOUCH_AND_KEYBOARD`
3. `HYDRATION_AND_NAVIGATION`
4. `MODULARITY_AND_LOC_BLOAT`
5. `GAME_ENGINE_AND_PROGRESSION`
6. `ACHIEVEMENT_AND_RETENTION`
7. `CONTENT_STEM_AND_RTL`
8. `UX_DENSITY_AND_COPY`
9. `SECURITY_XSS_AND_PII`
10. `BUILD_TEST_AND_PERF`

**Row Schema:** `{ id, category, agent, branch, pr, file_or_area, why_root_cause, fix_summary, date_utc, repeat_count }`

**Escalation Rule:** Whenever the bidaily PR triage automation (`05:00 Africa/Cairo`) sees `repeat_count >= 2` or two PRs fixing the same underlying issue twice, it closes the superseded duplicate (commenting the winning PR link), updates `error-ledger.{json,md}`, and calls `update_trigger` on the Daily Audit trigger (`03:00 Africa/Cairo`) to append an explicit prevention/dedup guard, logging the change in `ledger/prompt-changelog.md`.

---

## 6. Mandatory Non-Breaking Verification Gate

Every daily audit PR, bidaily merge candidate, and refactor MUST pass (`pnpm` only, `;` chaining only):

```bash
set -e ; python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict ; pnpm lint ; pnpm test ; rm -rf .next ; pnpm build
```

- Auto-revert and abort PR/merge if ANY command exits non-zero.
- Never push directly to `main` from the Daily Audit automation (PR-only).
- Always stop any spawned dev/preview servers before exiting.

---

## 7. Recurring Design & Functional Failure Taxonomy (10 Solidified Guardrails)

Distilled from PR #1038–#1041 user reviews and Graphify audits. Audit every PR and daily pass against these 10 failure modes:

1. **Patronizing Over-Explanation** (`UX_DENSITY_AND_COPY`): Multi-step `<ol>` tutorials, `"Use X · not Y"` warnings, or paragraph tips on self-evident flows (e.g., `AiBotLauncher`). **Rule:** Assume standard AI/web literacy — keep a 2–4 word hint + direct link.
2. **Decorative Noise & Dead-Weight Metadata** (`UX_DENSITY_AND_COPY`): Static dust/dot canvas overlays, corner brackets, `TERM`, `MEMORY NODE`, `SIGNAL: STABLE`, `DEFINITION`, `DECODED`, raw slugs, version/example stamps, or tag soup. **Rule:** Every visible mark must aid recall or action.
3. **Primary-Color Notification Fatigue** (`HARDCODED_STYLES_AND_THEME`): Reusing loud `--primary` on every repeated card button (`Open`, `LOAD_MODULE`, `Recommended`). **Rule:** Max 1 `--primary` hero CTA per viewport; use calm desaturated `--accent` on repeated actions.
4. **Value-Proposition Burial & Dev Jargon Leaks** (`UX_DENSITY_AND_COPY`): Putting Create/Import actions at the bottom or exposing `Import JSON`, `JSON`, `SERVER`, `LOAD_MODULE`, `Modes`. **Rule:** Put core value props at top using human labels (`Create Subject`, `Import Study File`, `Custom Train`).
5. **Unnecessary Customization Knobs** (`UX_DENSITY_AND_COPY`): Shipping cosmetic/mood switchers users never asked for (`Icon Vault`, `Icon Style`, `Swap Icon`, `Finals Prep ↻` mood cycler). **Rule:** Pick smart context-matched defaults instead of adding UI chrome.
6. **Disconnected Visual Hierarchy & Leaking Tour Dimmer** (`A11Y_TOUCH_AND_KEYBOARD`): Broken inter-unit map paths or spotlight overlays using `pointer-events-none` that let stray clicks hit dimmed nodes. **Rule:** Visually link related milestones (`treasure-trail.ts`) and block pointer events outside active tour controls.
7. **Post-Answer Visual Clutter & Uncontrolled Motion** (`GAME_ENGINE_AND_PROGRESSION`): Leaving irrelevant MCQ distractors expanded far above the explanation, or shipping motion without a user off-switch. **Rule:** Collapse distractors smoothly on reveal (keep 1 right or wrong+right adjacent to explanation) and gate all motion via `data-motion="off"` + `prefers-reduced-motion`.
8. **Hook-Order & Async `setState`-Return Races** (`HYDRATION_AND_NAVIGATION`): Placing `useMemo`/hooks after early returns (`React error #300`) or returning a boolean mutated inside `setState(prev => ...)`. **Rule:** Hooks strictly above returns; back synchronous return checks with a synced `useRef` + pure helper.
9. **Silent Schema Drop & Unfiltered Secondary Lists** (`GAME_ENGINE_AND_PROGRESSION`): Emitting metrics exceeding Zod `[min, max]` bounds (silently dropping `run_completed`), or rendering locked secret cards outside active `LIGHT`/`DARK` filters. **Rule:** Clamp telemetry outputs to schema bounds; apply list filters uniformly across primary and secondary/locked sections.
10. **Stale Preview-Server Verification** (`BUILD_TEST_AND_PERF`): Running browser QA against a leftover `next start` process serving an older `.next` bundle. **Rule:** Always confirm port `3000` is free (`ss -ltn`) after killing prior daemons before rebuilding and launching QA.
