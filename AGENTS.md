# FINALIST (MOLD V2) — Mastery Protocol: Agent Documentation

Single source of truth for any agent (human or AI) working on `finals-qb`. Read this fully before editing code. Detailed Archival Scratchy Ink design specs live in [`.agents/skills/archival-ink-design-system/SKILL.md`](.agents/skills/archival-ink-design-system/SKILL.md).

---

## 1. What This Project Is

**FINALIST** (internal architecture: MOLD V2) is a Next.js 16 App Router educational exam-mastery platform. Users load subjects (`FullSubjectData` JSON), drill across 7 game modes (Speedrun, Blitz, Hardcore, Survival, Practice, Flashcards, Full Revision), study with KaTeX math + Mermaid diagrams + Arabic RTL + SuperMemo SM-2 spaced repetition, and track telemetry, run history, and achievements.

**Stack:** Next.js 16.3.1, React 19, TypeScript 5.4, Tailwind CSS 3.4.17, shadcn/ui, Radix UI, `isomorphic-dompurify`, KaTeX, Mermaid 11, Clerk (optional when env key set), RevenueCat Web Billing, Microsoft Clarity, Google Analytics. Persistence is local-first (`localStorage` with async interfaces ready for IndexedDB/server upgrade).

---

## 2. Directory Map

```
app/
  layout.tsx            — Root layout: Geist + Playfair Display / Space Grotesk / JetBrains Mono, Clerk, Analytics
  providers.tsx         — SafeAuth > ColorTheme > PageLayout > [Graphics (planned)] > Stats > Purchases > Achievement
  globals.css           — Canonical design tokens & utilities (retiring dead styles/globals.css)
  page.tsx              — Entry: ActiveSessionClient (?subject=...) or RootSessionGate -> LandingPage
  landing/ subjects/ guide/ analytics/ pricing/ upgrade/  — Feature routes
  api/ai/*  api/payments/*  — AI generation jobs & RevenueCat verification/webhooks

lib/
  types/mold-types.ts   — Shared TS contracts, GAME_MODES, grade/label/stat utils (re-exported via lib/mold-types.ts)
  game/                 — GameEngineProvider, streak/shield, stats, cheat sheet, recallability
  achievement/          — AchievementProvider, condition evaluation, subject-scoped persistence
  subject/              — Subject store, persistence, sharing/HTML export, prompt builder
  themes/               — Multi-theme registry & ColorThemeProvider (migrating to 12 Archival Print Editions)
  layouts/              — 4 switchable workspace layouts & PageLayoutProvider
  graphics/             — GraphicsProvider, presets, InkAtmosphereLayer (SVG filter bank + scratch canvas)
  telemetry/ analytics/ audio/ navigation/ revenuecat/ utils/

components/
  landing/              — 9-scene 3D cardstock fold landing page (unifying into shared Archival Ink layer)
  mold/home/            — Dashboard, TopNavBar, SideNavBar, ModeSelector, SetupPanel, Stats, AddQuestionsWizard
  mold/game/            — GameRunner, GameHeader, QuestionCard (compound), GameFooter, Results, CheatSheet
  mold/flashcard/       — Standalone SM-2 FlashcardScreen, MemoryHeatmap, RetentionBadge
  mold/subject/         — SubjectSelector, SubjectImporter, ShareModal, ShareReceiver, PrintLayout
  mold/common/          — RichText, MermaidDiagram, Encyclopedia, ThemeSwitcherModal, LayoutSwitcherModal, Footer
  mold/achievement/ guide/ analytics/ payment/ layouts/
  ui/                   — shadcn/ui primitives (button, card, input)

.agents/skills/         — archival-ink-design-system, design-system-migration-wave, hardcoded-styles-triage, + stack skills
```

---

## 3. Design System (Target: FINALIST — Archival Scratchy Ink)

> **Migration status:** Currently transitioning from legacy MOLD V2 dark-terminal styles (`scanlines`, `border-glow*`, `cta-gradient`) into the unified **Archival Scratchy Ink** system across all routes and 12 color themes. Always follow [`.agents/skills/archival-ink-design-system/SKILL.md`](.agents/skills/archival-ink-design-system/SKILL.md).

- **Surfaces:** Tactile crosshatched cardstock (`.tex-surface`, `.tex-surface-deep`, `.tex-surface-inverted`) driven by `--hatch-a` / `--hatch-b`. No CRT scanlines or blurred neon glows.
- **Borders & Elevation:** `2px` (`ink-btn`, inputs, badges) and `2.5px` (`ink-frame`, cards, modals) borders in `hsl(var(--frame-border))`. Hard-offset shadows with **strictly `0px` blur** (`7px 7px 0` frames, `4px 4px 0` buttons; hover `-2px,-2px / 6px`, active `+2px,+2px / 1px`).
- **Radius:** Tight archival `2px` (`--radius: 0.125rem`, `rounded-sm` / `rounded-[2px]`); `rounded-full` strictly for indicator dots. Global `* { border-radius: 0 !important; }` is being retired.
- **Typography:** `font-serif` (`Playfair Display` 700/900) for display titles & question stems; `font-sans` (`Space Grotesk` 400–700) for body prose & options; `font-mono tabular-nums` (`JetBrains Mono`) for telemetry, timers, scores, keycaps, and stamps.
- **12 Color Themes (Same Scratchy Ink Grammar):** Default light `archival-parchment` (`#F4F1E8` / `#0D0D0C` / `#E5A900`) paired with default dark `archival-obsidian`, plus 10 re-skinned print editions (`paper-mono`, `solar-parchment`, `nordic-glacier`, `amber-phosphor`, `cyber-emerald`, `midnight-sapphire`, `crimson-dracula`, `solar-sepia`, `synthwave-neon`, `nordic-frost`).
- **Archival Print-Ink Status Tokens:** `--status-success` (forest green), `--status-danger` (stamp vermilion), `--status-warning` (burnt ochre), `--status-info` (blueprint cobalt) — WCAG AA `>= 4.5:1` on parchment and obsidian, always paired with an icon or text label (WCAG 1.4.1).
- **Graphics & Atmosphere:** Two-tier SVG ink-boil (`.ink-boil`, `.ink-boil-twitch`) + procedural `#scratch-canvas` managed centrally via `GraphicsProvider` with user controls in Settings (`TWITCH` toggle, tier, tempo `180/135/88ms`, textures, shadows, press physics, quiz auto-pause, `prefers-reduced-motion`). **Never** apply boil filters to readable body copy, question text, options, inputs, KaTeX, or Mermaid diagrams.
- **No Hardcoded Styles:** Zero raw hexes, `zinc/slate/gray/amber/emerald/red/...` static scales, literal `text-white`/`bg-black`, `rgba(...)` shadows, or legacy terminal classes outside theme definitions. Verify with `python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict`.

---

## 4. Data Contracts & Utilities

All shared contracts live in `lib/types/mold-types.ts`:

- `FullSubjectData`: `{ id, name, config: { title, description, themeColor?, version?, storageKey? }, questions: Question[], flashcards: Flashcard[], terminology: Terminology, achievements: RawAchievementDef[] }`
- `Question`: `{ id, type: "MCQ" | "TrueFalse", difficulty: "Easy" | "Medium" | "Hard", category, question, options: MCQOption[], answer, explanation?, hint?, diagram?, visualLatex?, visualHtml? }`
- `RunRecord`: `{ id, date, mode: GameModeId, score, correctAnswers, totalQuestions, timeTaken, streak, grade: LetterGrade, selectedCategory? }`
- Grades (`calculateGrade`): `S+ ≥ 97`, `S ≥ 93`, `A+ ≥ 90`, `A ≥ 87`, `B+ ≥ 80`, `C+ ≥ 70`, `D+ ≥ 60`, `F < 60`.
- Shared helpers (do not duplicate): `calculateGrade`, `gradeColor`, `gradeBgClass`, `gradeBgColor`, `formatTime`, `formatDate`, `modeLabel`, `formatLabel`, `computeAggregateStats`, `hasVisual`, `getCategoryAccent`.

---

## 5. State, Game & Achievement Architecture

- **Root Providers (`app/providers.tsx`):** `SafeAuthProvider` → `ColorThemeProvider` → `PageLayoutProvider` → `GraphicsProvider` (+ `<InkAtmosphereLayer />`) → `StatsProvider` → `PurchasesProvider` → `AchievementProvider`.
- **Game Engine (`lib/game/game-engine.tsx`):** Ephemeral per-session `GameEngineProvider` mounted inside `<GameRunner>`. `config` and `questions` are frozen on mount via `useRef`. Modes: `speedrun` (300s), `blitz` (120s), `hardcore` (Hard filter, fallback <5), `survival` (15s/q ramping down to 5s), `practice` (category filter), `full-revision` (ordered), `flashcards` (standalone `FlashcardScreen`). Actions: `SELECT_OPTION`, `REVEAL_ANSWER`, `NEXT_QUESTION`, `TICK`, `USE_HINT`, `FORFEIT`. Accuracy denominator is ALWAYS `score + wrongAnswers` (never `currentIndex`).
- **Achievement Engine (`lib/achievement/achievement-engine.tsx`):** Evaluates `accuracy_gte`, `streak_gte`, `mode_complete`, `speedrun_under`, `no_hints`, `runs_gte`, `all_categories`, `all_unlocked`. Guarded in `GameRunnerInner` by `achievementsFiredRef` so evaluation fires once per completed run against real `runs` state.
- **Persistence:** Subject- and user-scoped `localStorage` keys (`mold_v2_runs` capped at 50 runs, `mold_v2_achievements`, `mold_v2_color_theme`, `finalist_graphics_settings_v1`) behind async-friendly helpers ready for IndexedDB/server swap.

---

## 6. Component & Data Flow Summary

`HomeScreen` owns `view` (`home` | `game` | `stats`), `selectedMode`, `config`, and overlay toggles, delegating active play to `<GameRunner>` (`ToastLayer` → `GameErrorBoundary` → `FlashcardScreen` or `GameEngineProvider` → `GameRunnerInner` → `GameHeader`, compound `QuestionCard`, `GameFooter`, `ResultsScreen`). `ToastLayer` stays outermost so `useAchievementToast()` respects Rules of Hooks. All navigation/modals enforce keyboard navigation (`1–4`, `A–D`, `Enter`, `Space`, `H`, `R`, `M`, `/`, `Esc`) and focus traps (`tabIndex={-1}`, mount focus, `Tab`/`Shift+Tab`).

---

## 7. Engineering Constraints (Preserve 100%)

1. **DRY — use `formatLabel()` for all slug-to-title transforms.** Never inline `.split("-").map(...).join(" ")`.
2. **Accuracy denominator is `score + wrongAnswers`, not `currentIndex`.**
3. **`config` and `questions` props to `GameEngineProvider` must stay frozen after mount** (`useRef` stabilizer is load-bearing).
4. **`useGameEngine()` and `useAchievements()` throw outside their providers.** Verify component tree before consuming.
5. **`achievementsFiredRef` in `GameRunnerInner` ensures achievement evaluation fires exactly once.** Never remove it.
6. **`ToastLayer` render-prop remains the outermost wrapper in `GameRunner`** (Rules of Hooks compliance).
7. **All new type/data-layer utility functions go in `lib/types/mold-types.ts`.**
8. **Never use `DEMO_RUNS` as the achievement baseline in production.** Always pass real `runs`.
9. **SSR XSS Prevention:** Always use `isomorphic-dompurify` for HTML/question sanitization — never bypass on the server (`typeof window === 'undefined'`).
10. **Log PII/Secret Masking Integrity:** Regex masking filters in `lib/logger.ts` / `lib/utils/logger.ts` must preserve structural JSON characters (quotes, colons, commas) using capture groups.
11. **Accessibility (A11y) First:** Decorative icons get `aria-hidden="true"`; interactive controls get `focus-visible`/`focus-ring` and explicit `type="button"` (non-submit); toggles get `aria-pressed`; async buttons get `aria-busy`; dynamic empty/status text uses `role="status"` or `aria-live="polite"`; modals use `role="dialog"`, `aria-modal="true"`, `tabIndex={-1}`, Escape dismissal, and focus traps.
12. **Strict Mermaid Security Level:** Every `mermaid.initialize()` call MUST set `securityLevel: 'strict'`.
13. **Multi-Tenant Isolated Builds:** Respect `NEXT_DIST_DIR` across container configs to prevent build collisions.
14. **Consolidated Test Verification:** Official test command is `pnpm test`. Verify before committing.
15. **Node.js Process & Resource Hygiene:** Track and forcefully terminate any spawned background/dev/test server (`kill -9` on Unix, `taskkill /F /T /PID <pid>` on Windows) upon completion.
16. **Tailwind Design Tokenization:** Avoid inline arbitrary hexes or static color palettes; use CSS custom properties inside `:root` and semantic Tailwind utilities across all 12 themes.
17. **Responsive Sizing & Typography Overflows:** Scale headers responsively (`text-xl sm:text-2xl md:text-3xl`), apply `break-words` / `break-all` where needed, and wrap flexible text containers in `min-w-0 flex-1`.
18. **Next.js Compile Cache Cleansing:** Clear stale `.next` cache (`rm -rf .next`) before production builds (`pnpm build`).
19. **React Compound Component Architectures:** Keep presentation components focused (<300 LOC target), decouple context orchestration from UI, and use compound components over boolean prop proliferation.
20. **Socratic Navigation & Usability Feeds:** Maintain unified top nav with `"FINALIST"` branding, rotating `GUIDANCE_TIPS` study guidance feed, `GUIDE` link, and required feedback/mobile-drawer contracts tested in `lib/navigation/`.
21. **Decoupled Auto-Fix Architecture:** Keep `autoFixSubjectData` strictly decoupled from pure `validateSubjectData`.
22. **Graceful Parse Degradation:** Recover option-answer mismatches, normalize True/False labels (`"A"`/`"B"`), deduplicate IDs, and log orange recovery warnings in importer diagnostics.
23. **Generic JSON Bypass:** Check subject signatures (`hasSignature`) before running recovery transforms on arbitrary JSON payloads.
24. **Package Manager Selection (PNPM Only):** Never invoke `npm`, `yarn`, or `bun`. Use `pnpm` exclusively; `pnpm-lock.yaml` is the sole lockfile (`"preinstall": "npx only-allow pnpm"`).
25. **Terminal Command Chaining (Semicolon Rule):** Never chain commands with `&&` (cross-platform PowerShell/bash safety). Always use `;` or separate invocations.
26. **Automated Documentation Self-Annealing:** Re-sync rules and docs periodically (`.agent/workflows/self_annealing.md`) to prune stale or duplicated guidance and stay under the 24 KB rule cap.
27. **Exclusive Use of `/browser` Subagent:** Never write or execute ad-hoc Playwright scripts via `run_command` or spawn raw detached browsers. Delegate visual QA, UX audits, and screenshots to the `/browser` subagent.
28. **Scroll-Safe `.ink-frame` Shells:** Never put `overflow-x-auto` or `overflow-y-auto` directly on `.ink-frame` / `.ink-frame-sm`. Always separate a non-scrolling outer frame shell from an inner scrollable container so the `inset: -1.5px` hand-drawn `::after` border never slices across scrolled content.
29. **Zero-Flash Hydration & SPA Navigation:** Synchronously initialize client-only view/tour/prefs state inside components mounted post-hydration, guard unresolved routing states (e.g., `cohort === null`) with neutral `tex-surface` shells (never fallback to legacy views), keep the pre-paint dark-mode `<script>` in `app/layout.tsx` synced with baseline `[data-theme-mode="dark"]` tokens in `app/globals.css`, and use `router.push` instead of `window.location.href` for internal route transitions.
30. **Mobile Touch Ergonomics & Zero-Overflow:** Every interactive control (`button`, `a`, `[role="button"]`) on `< sm:` mobile viewports MUST meet `≥44×44px` (`min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px]`), and all screens MUST satisfy `scrollWidth <= innerWidth` at `375×812` and `1280×800`.
31. **Human Archival Copy & Visual Calm:** Never ship legacy underscore terminal jargon (`CHALLENGE_ID`, `MASTERY_TELEMETRY`, `OPTION_01`, `SUBMIT_SEQUENCE`, `CONTINUE_SESSION`, `VIEW_RESULTS`, `SYSTEM_EXPLANATION`, `[DECK]`) in learner-facing UI. Keep quiz chrome single-glance with compact horizontal option rows so all 4 options remain visible above the fold on mobile whenever no visual specimen is stacked.
32. **Static-First Primary Flows & Zero Inline `<style>`:** Statically import primary user-flow screens and modals (`RoadmapHomeView`, `QuickSubjectForgeModal`) rather than `next/dynamic` so offline/restricted environments never hit chunk `403` crashes. Define `@keyframes` exclusively in `app/globals.css`, never inside JSX `<style>` tags.
33. **Progression Anti-Cheese & Telemetry Precision:** Require `≥80%` `answeredQuestions` before unlocking a roadmap door via `roadmapNodeId`, and emit `milestone_unlocked` strictly when real Category Milestones or the Final Exam gate complete (`after.completedMilestones > before.completedMilestones`).
34. **Pure Refactor Separation & Compound Preservation:** Never mix behavior-preserving refactors with UI/feature changes in the same commit. Keep presentation files `<300 LOC`, preserve public compound APIs (`QuestionCard.*`, `QuestionCardContext`, `hasVisual()` dual-column support, mode variants), keep imports strictly at module top, and remove dead orphaned component files.
35. **Modular Folder Architecture for Large Files (`>300 LOC`):** Decompose any file exceeding `300 LOC` into a sibling folder of focused `<200 LOC` sub-modules behind a single thin barrel/interface file (`<35 LOC`) at the original path so `node --experimental-strip-types` and app imports remain 100% backward-compatible.
36. **Checkpointed Multi-Step Execution on Critical Features:** Never execute high-impact core-loop changes (Question UI, Game Engine, Roadmap, Achievements) in a single rushed pass; break them into discrete verification-gated steps (Round 1 prototype/test → Round 2 synthesis/validation → incremental component checkpoints → live `/browser` QA → rubric update).
37. **Dedicated Knowledge Hub Sync (`AhmedNasser-bug/finals-qb-knowledge`):** Mirror `AGENTS.md`, `.agents/skills/*`, daily audit rubrics, architecture notes, and the 10-category Error Ledger to the private `AhmedNasser-bug/finals-qb-knowledge` repo after every critical architectural or product change.
38. **Stitch-Assisted Design Exploration (When Connected):** When the Google Stitch MCP plugin is connected in a session, leverage Stitch canvas/variants/`DESIGN.md` to save tokens during visual exploration without relaxing Archival Scratchy Ink or WCAG 2.2 AA rubrics.
39. **Prior-Knowledge Economy & Primary-Accent Restraint:** Assume learners know standard AI/web workflows — replace multi-step instructions and verbose card tips with a 2–4 word hint and direct link; strip dead-weight metadata (`TERM`, `MEMORY NODE`, `SIGNAL:`, raw slugs, version/example/tag soup, viewport dust dots); reserve `--primary` for at most 1 hero CTA per viewport (use calm `--accent` for repeated list/grid buttons); surface core value propositions (Create/Import Deck) at the top; ban developer jargon (`Import JSON`, `JSON`, `SERVER`, `LOAD_MODULE`); avoid exposing unnecessary cosmetic/mood customization knobs when smart defaults suffice.
40. **Synchronous Ref-Backed Returns, Schema Clamping & Pointer-Safe Overlays:** Never derive a synchronous return value from a variable mutated inside a React `setState(prev => ...)` updater (back it with a synced `useRef` and keep every hook above early returns); clamp all telemetry metrics to their exact Zod schema `[min, max]` bounds; apply active list filters uniformly to secondary/locked sections; make spotlight/tour backdrops intercept pointer events (`pointer-events-auto`) so dimmed controls underneath cannot be accidentally clicked.

---

## 8. Available Workflows & Skills

- **Design System:** [`.agents/skills/archival-ink-design-system/SKILL.md`](.agents/skills/archival-ink-design-system/SKILL.md)
- **Wave Migration:** [`.agents/skills/design-system-migration-wave/SKILL.md`](.agents/skills/design-system-migration-wave/SKILL.md)
- **Hardcoded Style Triage:** [`.agents/skills/hardcoded-styles-triage/SKILL.md`](.agents/skills/hardcoded-styles-triage/SKILL.md) (`triage_styles.py --strict`)
- **Safe Refactoring:** `.agents/skills/refactor/SKILL.md` (`github/awesome-copilot`) & `.agents/skills/refactor-plan/SKILL.md`
- **Game Feel & Engagement:** `.agents/skills/game-feel-and-juice/SKILL.md`, `.agents/skills/ui-ux-and-feedback/SKILL.md` (`gamestack`), `.agents/skills/delight/SKILL.md`, `.agents/skills/critique-rubric/SKILL.md`
- **Daily Audit Rubric:** [`.agents/skills/finalist-daily-audit-rubric/SKILL.md`](.agents/skills/finalist-daily-audit-rubric/SKILL.md)
- **PR Triage & Cleanup:** `.agent/workflows/pr_triage_release_cleanup.md`
- **Self-Annealing:** `.agent/workflows/self_annealing.md`

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
