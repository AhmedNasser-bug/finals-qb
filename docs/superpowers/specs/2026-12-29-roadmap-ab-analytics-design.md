# Phase 2 Design Doc: Adaptive Mastery Roadmap, A/B Study & Pedagogical Analytics

**Branch:** `feat/roadmap-ab-study-analytics`  
**Base:** `main` (`293c611`)  
**Date:** 2026-12-29

## 1. Goals
1. **Eliminate choice paralysis and onboarding friction (Track A):** Guide learners directly into their next highest-value session via a playful **Fancy Pants Adventure × Archival Scratchy Ink** Mastery Roadmap (Cohort B) compared cleanly against the existing 7-mode dashboard (Cohort A).
2. **Protect technical IP on `/landing` (Track B):** Remove implementation specifics (internal schema keys, SM-2/CHI thresholds, compression/hash formulas, storage internals) from public marketing copy while preserving all 9 scenes and accessible DOM IDs.
3. **Deliver empirical pedagogical evaluation for peer-review resubmission (Track C):** Collect strictly anonymous, zero-PII study events through a scalable pluggable analytics store (`postgres` → `turso` → `upstash-kv` → `local-ndjson`), surface live progress/record-time/Hake-gain/friction comparisons inside `/analytics` Tab 4, and export IEEE-ready LaTeX tables and zero-PII CSVs. Peer-review Weakness #3 (LLM hallucination benchmarks) remains explicitly deferred.

## 2. Track A — Adaptive Roadmap, 16-Icon Store & HUDless Intro

### 2.1 Shared Types (`lib/types/mold-types.ts` & `lib/subject/subject-persistence.ts`)
- `StudyGoalPreset`: `"finals_prep" | "concept_journey" | "quick_drill" | "full_revision"`
- `StudyCohort`: `"A" | "B"`
- `RoadmapViewStyle`: `"map" | "zen"` (prepared for future A/B follow-up)
- Optional `config.studyGoal?: StudyGoalPreset` preserved safely through `validateSubjectData` / `autoFixSubjectData`.
- Optional `roadmapNodeId?: string` on `GameConfig` and `RunRecord`.

### 2.2 Curated 16-Icon Mood-Matched Store (`lib/roadmap/roadmap-icons.ts`)
All 16 icons strictly use Archival 3-color semantic CSS variables (`hsl(var(--frame-border))`, `hsl(var(--card))`, `hsl(var(--primary))`, plus restrained `hsl(var(--status-danger))` sparks on aggressive challenge icons) and live inside `.ink-boil-twitch` — never applied to readable copy.

| Mood Pool | Official Mode SVGs (`ink-illustrations.tsx`) | Weird Sketchbook Doodles (`roadmap-doodles.tsx`) |
|---|---|---|
| `chill` (7) | `scantron-pencil`, `local-decks`, `revision-binder` | `cram-mug`, `paper-plane`, `rubber-duck`, `chill-snail` |
| `timed` (4) | `stopwatch`, `blitz-spark` | `panic-alarm`, `rocket-pencil` |
| `aggressive` (4) | `hardcore-flame`, `survival-shield` | `ticking-bomb`, `boss-skull` |
| `final` (1) | `trophy-medal` | — |

Deterministic FNV-1a pairing hashes `(subjectId, preset, nodeIndex, rerollSeed, style)` within each node's mood pool and avoids duplicate icons across a course map. Users can cycle `Mix` / `Mode` / `Weird`, re-roll (`🎲`), or pick any icon manually in the 16-icon vault.

### 2.3 Roadmap Engine (`lib/roadmap/roadmap-engine.ts`)
- Clusters subject categories into 4–7 ordered milestones (leading chapter stages + **Midterm Boss Mock** + **Final Exam Sim**).
- Guarantees non-empty pools even for tiny 1–2 category decks (e.g., `theory-of-computation`).
- Computes recall %, completion state (`done | active | locked`), readiness %, recommended mode + `SetupConfig`, and a mood-matched Fancy Pants avatar callout (`CHILL!`, `HUSTLE!`, `BOSS!`, `FINALE!`).

### 2.4 HUDless Cinematic Entry (`components/mold/roadmap/roadmap-home-view.tsx`)
Plays once per subject per session (auto-skipped under `prefers-reduced-motion`, instantly skippable via click/`Space`/`Escape`, replayable via `▶` pill):
1. `trail` (0–850ms): HUD hidden; S-curve trail draws in and archway doors appear.
2. `focus` (850–1550ms): Active door pulses; Fancy Pants stick runner lands on its ledge.
3. `callout` (1550–2300ms): Avatar Directive bubble pops beside the active door with a 1-tap `START NOW [↵]` CTA.
4. `ready` (2300ms+): Weightless floating top/bottom pills glide in without slicing the open parchment canvas.

### 2.5 Low-Friction 2-Step Subject Forge (`quick-subject-forge-modal.tsx`)
- **Step 1:** Course name + Goal preset (`Finals Prep` / `Concept` / `Quick Drill`).
- **Step 2:** Paste JSON, drop `.json` file, or copy 1-click BYO prompt. Saves `config.studyGoal`, emits `subject_created`, and keeps a link to the full 5-step importer.

## 3. Track B — Landing Page IP Scrub
Scrubs schema names (`FullSubjectData`), spaced-repetition internals (`SM-2`, `CHI`, `>7,000 ms`, `R(t) = e^(-t/S)`), hash share protocol (`#share=`), local storage implementation details, and internal renderer specs (`KaTeX`, `strict-sandbox Mermaid`) from `app/landing/page.tsx`, `components/landing/landing-data.ts`, `components/landing/landing-page.tsx`, `components/landing/workspace-copy-action.tsx`, and `components/landing/fold-engine.tsx`.

## 4. Track C — Strictly Analytics-Only Zero-PII Study DB & `/analytics` Tab 4

### 4.1 Zero-PII Event Contract (`lib/study/study-types.ts`)
Zod schema (`StudyEventSchema`, `.strip()`) permits only:
- `id`, `participantId` (anonymous UUID), `cohort` (`"A" | "B"`), `subjectId`, `eventType`, `ts`
- Optional numeric metrics: `durationMs`, `scorePct`, `baselineScorePct`, `hakeGain`, `timeToMasterySec`, `nodeIndex`, `hintsUsed`, `frictionCount`
- Optional enum tags: `mode`, `studyGoal`, `createMethod`

No emails, names, user IDs, question stems, answers, or free-form text are accepted or persisted.

### 4.2 Pluggable Storage Backends (`lib/study/analytics-store.ts`)
Auto-selected at runtime by environment variables:
1. `postgres` — `POSTGRES_URL` or `DATABASE_URL` (via `pg` Pool, idempotent `finalist_study_events` table + indexes)
2. `turso` — `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` (HTTP v2 pipeline API)
3. `upstash-kv` — `KV_REST_API_URL` + `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (REST API)
4. `local-ndjson` — immediate zero-config fallback writing `.study-analytics/events.ndjson` (or `/tmp/finalist-study-analytics/events.ndjson` on Vercel)

### 4.3 API Endpoints & Dashboard
- `POST /api/study/events` — validates up to 50 events per batch, strips unknown fields, returns `202`.
- `GET /api/study/summary?subjectId=&days=` — returns aggregated `PedagogicalStudySummary`, storage backend badge, and durability flag (`Cache-Control: no-store`).
- `/analytics` **Tab 4 (`4. PEDAGOGICAL & A/B STUDY`)** merges server + local study events (deduplicated by `id`), renders progress rates, record mastery times, Hake gain ⟨g⟩, time-to-first-drill, Cohen's *d*, and one-click **Copy IEEE LaTeX Table** / **Download Zero-PII CSV** exports.
