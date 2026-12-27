#!/usr/bin/env python3
"""
FINALIST Archival Ink - Hardcoded Styles Triage & Audit Scanner
Scans source files (.tsx, .ts, .jsx, .js) for hardcoded colors, arbitrary hex values,
non-semantic Tailwind palettes, literal white/black classes, hardcoded rgba shadows,
and legacy MOLD V2 terminal classes that break multi-theme Archival Scratchy Ink compliance.
"""

import sys
import re
import json
import argparse
from pathlib import Path
from typing import Dict, List, Any

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# Regex patterns for style violations
HEX_PATTERN = re.compile(r'#([0-9a-fA-F]{3,8})\b')
ARBITRARY_COLOR_PATTERN = re.compile(
    r'\b(?:bg|text|border(?:-[trblxy])?|ring|shadow|from|to|via|fill|stroke)-\[#([0-9a-fA-F]{3,8})(?:\/[0-9%]+)?\]'
)
NON_SEMANTIC_PALETTES = re.compile(
    r'\b(?:hover:|focus:|focus-visible:|group-hover:|dark:)?'
    r'(?:bg|text|border(?:-[trblxy])?|ring|from|to|via|fill|stroke)-'
    r'(?:zinc|slate|gray|neutral|stone|amber|emerald|red|orange|blue|cyan|violet|purple|rose|teal|indigo|lime|yellow|green|pink|fuchsia)-'
    r'(?:50|100|200|300|400|500|600|700|800|900|950)(?:\/[0-9]+)?\b'
)
LITERAL_WHITE_BLACK = re.compile(
    r'\b(?:hover:|focus:|group-hover:)?(?:text-white|bg-black|hover:text-white|hover:bg-black|text-black)(?:\/[0-9]+)?\b'
)
HARDCODED_RGBA_SHADOW = re.compile(r'shadow-\[[^\]]*rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+[^\]]*\]')
LEGACY_TERMINAL_CLASS = re.compile(r'\b(?:scanlines|border-glow(?:-danger|-success)?|cta-gradient|input-hud|ghost-border)\b')

# Direct hex-to-token suggested translations for Archival Scratchy Ink
TOKEN_TRANSLATIONS = {
    # Legacy MOLD V2 terminal hexes
    "07080a": "bg-card (base surface / input wells)",
    "101115": "bg-panel (elevated container)",
    "111215": "bg-panel (elevated container)",
    "121318": "bg-secondary/60 (interactive hover)",
    "0d0e11": "bg-card / bg-surface-deep (top bars / wells)",
    "fecc17": "text-primary / bg-primary / border-primary (theme accent)",
    "4ae176": "text-status-success / bg-status-success (semantic success)",
    "a4acba": "text-muted-foreground",
    "1b1b1f": "bg-card / bg-panel",
    "2a2a2a": "bg-secondary / bg-muted",
    "930013": "text-status-danger / border-status-danger",
    "ff4d4d": "text-status-danger / border-status-danger",
    # Raw Archival Scratchy Ink hexes (must be tokenized for 12-theme support)
    "f4f1e8": "bg-background / bg-card / text-background",
    "f4f1ea": "bg-background / bg-card / text-background",
    "e7e1d2": "bg-surface-deep / bg-secondary",
    "0d0d0c": "text-foreground / border-frame / bg-foreground",
    "565249": "text-muted-foreground",
    "e5a900": "text-primary / bg-primary / border-primary",
    "f7c600": "bg-primary-bright / text-primary",
}

LEGACY_CLASS_SUGGESTIONS = {
    "scanlines": ".tex-surface / .tex-surface-deep / .tex-surface-inverted",
    "border-glow": ".ink-frame / .ink-frame-sm / border-2 border-primary",
    "border-glow-danger": ".ink-frame-sm border-status-danger",
    "border-glow-success": ".ink-frame-sm border-status-success",
    "cta-gradient": ".ink-btn-primary",
    "input-hud": ".ink-input",
    "ghost-border": "border-2 border-border",
}

DEFAULT_SCAN_DIRS = ["components", "app", "lib/types"]
EXCLUDED_FILES = [
    "globals.css",
    "theme-registry.ts",
    "definitions",
    "triage_styles.py",
    "tailwind.config.ts",
]

SVG_FLAGGED_HEXES = set(TOKEN_TRANSLATIONS.keys())


def should_skip(path: Path) -> bool:
    posix = path.as_posix()
    for exc in EXCLUDED_FILES:
        if exc in posix:
            return True
    return False


def scan_file(file_path: Path) -> Dict[str, Any]:
    try:
        content = file_path.read_text(encoding="utf-8")
    except Exception as e:
        return {"error": str(e), "path": str(file_path)}

    lines = content.splitlines()
    violations = []
    is_print_layout = "print-layout" in file_path.as_posix()

    for idx, line in enumerate(lines, start=1):
        line_strip = line.strip()
        # Skip pure comments or imports
        if line_strip.startswith(("//", "/*", "*", "import ")):
            continue

        # 1. Arbitrary hex colors in classNames
        for match in ARBITRARY_COLOR_PATTERN.finditer(line):
            hex_val = match.group(1).lower()
            suggestion = TOKEN_TRANSLATIONS.get(
                hex_val, "Use dynamic token (bg-card, text-primary, text-muted-foreground, status-*)"
            )
            violations.append({
                "line": idx,
                "type": "arbitrary-hex-class",
                "match": match.group(0),
                "hex": f"#{hex_val}",
                "snippet": line_strip[:120],
                "suggestion": suggestion,
            })

        # 2. Raw hex in styles, SVGs, or general strings
        for match in HEX_PATTERN.finditer(line):
            hex_code = match.group(1).lower()
            matched_str = f"#{hex_code}"
            if any(v["line"] == idx and matched_str in v["match"] for v in violations):
                continue
            if "stroke=" in line or "fill=" in line or "<svg" in line or "<path" in line:
                if hex_code in SVG_FLAGGED_HEXES:
                    violations.append({
                        "line": idx,
                        "type": "svg-hardcoded-hex",
                        "match": matched_str,
                        "hex": matched_str,
                        "snippet": line_strip[:120],
                        "suggestion": "Use currentColor or hsl(var(--primary|foreground|background))",
                    })
                continue
            if hex_code in TOKEN_TRANSLATIONS:
                violations.append({
                    "line": idx,
                    "type": "raw-hex-code",
                    "match": matched_str,
                    "hex": matched_str,
                    "snippet": line_strip[:120],
                    "suggestion": TOKEN_TRANSLATIONS[hex_code],
                })

        # 3. Non-semantic palette colors
        for match in NON_SEMANTIC_PALETTES.finditer(line):
            matched_cls = match.group(0)
            violations.append({
                "line": idx,
                "type": "hardcoded-palette",
                "match": matched_cls,
                "snippet": line_strip[:120],
                "suggestion": "Use foreground, muted-foreground, card, secondary, border, primary, status-*, or cat-*",
            })

        # 4. Literal text-white / text-black / bg-black outside print-only black/white ink
        for match in LITERAL_WHITE_BLACK.finditer(line):
            matched_cls = match.group(0)
            if is_print_layout and ("print-only" in line_strip or matched_cls in ("text-black", "bg-white")):
                continue
            violations.append({
                "line": idx,
                "type": "literal-white-black",
                "match": matched_cls,
                "snippet": line_strip[:120],
                "suggestion": "Use text-foreground, text-primary-foreground, bg-background, or bg-foreground",
            })

        # 5. Hardcoded RGBA shadow glows
        for match in HARDCODED_RGBA_SHADOW.finditer(line):
            violations.append({
                "line": idx,
                "type": "hardcoded-rgba-shadow",
                "match": match.group(0),
                "snippet": line_strip[:120],
                "suggestion": "Use shadow-ink / shadow-ink-sm / shadow-ink-accent / .ink-frame",
            })

        # 6. Legacy MOLD V2 terminal classes
        for match in LEGACY_TERMINAL_CLASS.finditer(line):
            cls_name = match.group(0)
            violations.append({
                "line": idx,
                "type": "legacy-terminal-class",
                "match": cls_name,
                "snippet": line_strip[:120],
                "suggestion": LEGACY_CLASS_SUGGESTIONS.get(cls_name, "Replace with Archival Scratchy Ink utility"),
            })

    return {
        "path": str(file_path),
        "violations": violations,
        "count": len(violations),
    }


def collect_targets(targets: List[str]) -> List[Path]:
    paths: List[Path] = []
    for target in targets:
        p = Path(target)
        if not p.exists():
            continue
        if p.is_file():
            if not should_skip(p):
                paths.append(p)
        else:
            for ext in ("*.tsx", "*.ts", "*.jsx", "*.js"):
                for f in p.rglob(ext):
                    if not should_skip(f):
                        paths.append(f)
    return sorted(set(paths))


def run_triage(dirs: List[str], json_mode: bool = False, min_count: int = 1, strict: bool = False):
    results = []
    total_violations = 0

    for f in collect_targets(dirs):
        res = scan_file(f)
        if res.get("count", 0) >= min_count:
            results.append(res)
            total_violations += res["count"]

    results.sort(key=lambda x: x.get("count", 0), reverse=True)

    if json_mode:
        print(json.dumps({
            "total_violations": total_violations,
            "total_files_affected": len(results),
            "files": results,
        }, indent=2))
        if strict and total_violations > 0:
            sys.exit(1)
        return

    print("=" * 80)
    print("FINALIST ARCHIVAL INK - HARDCODED STYLES TRIAGE REPORT")
    print(f"Total Violations: {total_violations} across {len(results)} files")
    print("=" * 80)

    for item in results:
        print(f"\n📂 {item['path']} ({item['count']} violations):")
        for v in item["violations"]:
            print(f"  Line {v['line']:<4} [{v['type']:<21}] Found: {v['match']:<32}")
            print(f"       -> Suggestion: {v.get('suggestion', 'Use semantic token')}")
            print(f"       -> Snippet: {v['snippet']}")

    print("\n" + "=" * 80)
    if total_violations == 0:
        print("Clean! Zero hardcoded style or legacy terminal violations detected.")
    else:
        print("Next action: Refactor offending files using archival-ink-design-system tokens.")
        print("Verification: Run triage_styles.py --strict, 'pnpm lint', and 'pnpm test'.")
    print("=" * 80)

    if strict and total_violations > 0:
        sys.exit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Scan codebase for hardcoded style and legacy terminal violations.")
    parser.add_argument("dirs", nargs="*", default=DEFAULT_SCAN_DIRS, help="Files or directories to scan")
    parser.add_argument("--json", action="store_true", help="Output results as JSON")
    parser.add_argument("--min", type=int, default=1, help="Minimum violation count to report")
    parser.add_argument("--strict", action="store_true", help="Exit with code 1 if any violations are found")
    args = parser.parse_args()

    run_triage(args.dirs, json_mode=args.json, min_count=args.min, strict=args.strict)
