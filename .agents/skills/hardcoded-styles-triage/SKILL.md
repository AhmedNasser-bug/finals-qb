---
name: hardcoded-styles-triage
description: Systematically scans, audits, triages, and refactors hardcoded colors, arbitrary hex classes, non-semantic Tailwind scales, rgba shadows, and legacy MOLD V2 terminal classes across finals-qb to enforce 100% Archival Scratchy Ink multi-theme compliance. Use whenever asked to "triage hardcoded styles", "refactor styles", "remove hardcoded colors", "fix theme styling", "audit styling", "theme compatibility pass", "make styles dynamic", or "run daily styles pass".
file_names:
    - references/token-map.md
    - scripts/triage_styles.py
---
# Hardcoded Styles Triage & Refactor Skill (`hardcoded-styles-triage`)

Autonomous audit and refactor protocol enforcing zero hardcoded styles and zero legacy dark-terminal utilities across all **12 Archival Scratchy Ink themes** in `finals-qb`.

---

## 1. Detection Categories (6 Classes)

1. **Arbitrary Hex Classes (`arbitrary-hex-class`)**: `bg-[#...]`, `text-[#...]`, `border-[#...]`, `border-t-[#...]`, `ring-[#...]`, `fill-[#...]`, `stroke-[#...]`.
2. **Raw Hex Codes (`raw-hex-code`) & SVG Hexes (`svg-hardcoded-hex`)**: Legacy MOLD V2 hexes (`#fecc17`, `#4ae176`, `#07080a`, `#101115`, `#930013`, `#ff4d4d`) AND raw Archival hexes (`#F4F1E8`, `#F4F1EA`, `#E7E1D2`, `#0D0D0C`, `#565249`, `#E5A900`, `#F7C600`).
3. **Static Non-Semantic Palettes (`hardcoded-palette`)**: `zinc-*`, `slate-*`, `gray-*`, `neutral-*`, `stone-*`, `amber-*`, `emerald-*`, `red-*`, `orange-*`, `blue-*`, `cyan-*`, `violet-*`, `purple-*`, `rose-*`, `teal-*`, `indigo-*`, `lime-*`, `yellow-*`, `green-*`, `pink-*`, `fuchsia-*` (including `hover:`, `focus:`, `dark:`, `border-t-`, `border-l-`, `from-`, `to-`, `via-`).
4. **Literal White / Black (`literal-white-black`)**: `text-white`, `text-black`, `bg-black` (with explicit print-only exemption inside `print-layout.tsx`).
5. **Hardcoded RGBA Shadows (`hardcoded-rgba-shadow`)**: Any `shadow-[...rgba(...)...]`.
6. **Legacy Terminal Classes (`legacy-terminal-class`)**: `scanlines`, `border-glow`, `border-glow-danger`, `border-glow-success`, `cta-gradient`, `input-hud`, `ghost-border`.

Default scan directories: `components/`, `app/`, and `lib/types/`.

---

## 2. Execution Workflow

### Step 1: Run Automated Triage Scanner
```bash
# Full repository audit
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --min 1

# Target specific wave files
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py components/mold/home/top-nav-bar.tsx

# JSON output
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --json

# Strict CI / wave completion gate (exits 1 if total_violations > 0)
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict
```

### Step 2: Refactor Using the Translation Matrix
Consult [references/token-map.md](./references/token-map.md) and [archival-ink-design-system](../archival-ink-design-system/SKILL.md). Replace offending classes with dynamic semantic tokens and Archival Scratchy Ink primitives (`.tex-surface*`, `.ink-frame*`, `.ink-btn*`, `.ink-input`).

### Step 3: Verify Zero Regressions (PNPM Only, Semicolon Chaining)
```bash
python3 .agents/skills/hardcoded-styles-triage/scripts/triage_styles.py --strict <modified_files>
pnpm lint ; pnpm test
rm -rf .next ; pnpm build
```

### Step 4: Update Triage Ledger
Record completed wave/batch reductions in `.agents/triages/hardcoded-styles-registry.json`.

---

## 3. Completion Checklist
- [ ] Automated scan completed across target files (or full repo for final gate).
- [ ] `triage_styles.py --strict` exits 0 with **0 violations**.
- [ ] `pnpm lint` exits 0.
- [ ] `pnpm test` passes 100% with 0 failures.
- [ ] Triage ledger updated.
