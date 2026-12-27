"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { logger } from "@/lib/logger"
import { useColorTheme } from "@/lib/themes/theme-context"
import type { ColorThemeSpec } from "@/lib/themes/theme-types"

// ─── Types ────────────────────────────────────────────────────────────────────

type DiagramErrorCode =
  | "INITIALIZATION_FAILED"
  | "SYNTAX_ERROR"
  | "UNSUPPORTED_DIAGRAM"
  | "RENDER_TIMEOUT"
  | "SECURITY_VIOLATION"
  | "UNKNOWN"

interface DiagramError {
  code: DiagramErrorCode
  message: string
  details?: string
}

interface MermaidDiagramProps {
  /** Raw Mermaid source code. Required. */
  chart: string
  /** Unique ID used as the SVG element ID — must be unique across the page. */
  id: string
  /** Optional extra className for the wrapper div. */
  className?: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SUPPORTED_TYPES = [
  "graph",
  "flowchart",
  "sequenceDiagram",
  "classDiagram",
  "stateDiagram",
  "stateDiagram-v2",
  "erDiagram",
  "journey",
  "gantt",
  "pie",
  "requirementDiagram",
  "gitGraph",
  "mindmap",
  "timeline",
  "xychart-beta",
  "block-beta",
]

const SECURITY_PATTERNS = [
  /<script/i,
  /javascript:/i,
  /onerror\s*=/i,
  /onclick\s*=/i,
  /onload\s*=/i,
  /data:text\/html/i,
]

const RENDER_TIMEOUT_MS = 8000

let globalRenderSeq = 0

// ─── Theme config — Dynamic Archival Scratchy Ink sync across all 12 themes ──

function rgbChannelToHex(channel: number): string {
  const clamped = Math.min(1, Math.max(0, channel))
  return Math.round(clamped * 255).toString(16).padStart(2, "0")
}

/**
 * Converts space-separated CSS HSL channels (e.g. "45 36% 93%" or "220 15% 4.5%")
 * to a 7-char lowercase hex string so Mermaid 11's khroma parser can safely
 * compute derived base-theme colors across all 12 print editions.
 */
function hslChannelsToHex(hsl: string, fallback?: string): string {
  const safeFallback =
    fallback ??
    `#${rgbChannelToHex(0)}${rgbChannelToHex(0)}${rgbChannelToHex(0)}`
  if (!hsl || typeof hsl !== "string") return safeFallback

  const stripped = hsl.trim().replace(/^hsl\(\s*/i, "").replace(/\s*\)$/, "")
  const parts = stripped.split(/[\s,/]+/).filter(Boolean)
  if (parts.length < 3) return safeFallback

  const rawH = Number.parseFloat(parts[0])
  const rawS = Number.parseFloat(parts[1])
  const rawL = Number.parseFloat(parts[2])
  if (!Number.isFinite(rawH) || !Number.isFinite(rawS) || !Number.isFinite(rawL)) {
    return safeFallback
  }

  const h = ((rawH % 360) + 360) % 360
  const s = Math.min(100, Math.max(0, rawS)) / 100
  const l = Math.min(100, Math.max(0, rawL)) / 100

  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2

  let r = 0
  let g = 0
  let b = 0
  if (h < 60) {
    r = c
    g = x
  } else if (h < 120) {
    r = x
    g = c
  } else if (h < 180) {
    g = c
    b = x
  } else if (h < 240) {
    g = x
    b = c
  } else if (h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }

  return `#${rgbChannelToHex(r + m)}${rgbChannelToHex(g + m)}${rgbChannelToHex(b + m)}`
}

function getMermaidConfig(theme: ColorThemeSpec) {
  const { tokens, mode } = theme
  const background = hslChannelsToHex(tokens.background)
  const card = hslChannelsToHex(tokens.card, background)
  const surfaceDeep = hslChannelsToHex(tokens.surfaceDeep, card)
  const secondary = hslChannelsToHex(tokens.secondary, surfaceDeep)
  const muted = hslChannelsToHex(tokens.muted, surfaceDeep)
  const foreground = hslChannelsToHex(tokens.foreground)
  const mutedForeground = hslChannelsToHex(tokens.mutedForeground, foreground)
  const secondaryForeground = hslChannelsToHex(tokens.secondaryForeground, foreground)
  const frameBorder = hslChannelsToHex(tokens.frameBorder, foreground)
  const border = hslChannelsToHex(tokens.border, frameBorder)
  const primary = hslChannelsToHex(tokens.primary, foreground)
  const primaryForeground = hslChannelsToHex(tokens.primaryForeground, background)
  const statusInfo = hslChannelsToHex(tokens.statusInfo, primary)
  const statusInfoForeground = hslChannelsToHex(tokens.statusInfoForeground, background)
  const statusSuccess = hslChannelsToHex(tokens.statusSuccess, primary)
  const statusWarning = hslChannelsToHex(tokens.statusWarning, primary)
  const statusDanger = hslChannelsToHex(tokens.statusDanger, primary)

  return {
    startOnLoad: false,
    securityLevel: "strict" as const,
    theme: "base" as const,
    themeVariables: {
      darkMode: mode === "dark",
      background,
      mainBkg: card,
      nodeBkg: card,
      secondBkg: surfaceDeep,
      primaryColor: card,
      primaryTextColor: foreground,
      primaryBorderColor: frameBorder,
      secondaryColor: secondary,
      secondaryTextColor: secondaryForeground,
      secondaryBorderColor: frameBorder,
      tertiaryColor: surfaceDeep,
      tertiaryTextColor: foreground,
      tertiaryBorderColor: border,
      lineColor: frameBorder,
      defaultLinkColor: frameBorder,
      arrowheadColor: frameBorder,
      textColor: foreground,
      titleColor: foreground,
      nodeBorder: frameBorder,
      nodeTextColor: foreground,
      border2: border,
      clusterBkg: surfaceDeep,
      clusterBorder: border,
      edgeLabelBackground: background,
      labelBackgroundColor: card,
      labelBoxBkgColor: surfaceDeep,
      labelBoxBorderColor: frameBorder,
      labelTextColor: foreground,
      loopTextColor: foreground,
      actorBkg: surfaceDeep,
      actorBorder: primary,
      actorTextColor: foreground,
      actorLineColor: frameBorder,
      signalColor: primary,
      signalTextColor: foreground,
      sequenceNumberColor: primaryForeground,
      noteBkgColor: surfaceDeep,
      noteTextColor: foreground,
      noteBorderColor: statusWarning,
      activationBkgColor: secondary,
      activationBorderColor: frameBorder,
      stateBkg: card,
      stateLabelColor: foreground,
      compositeBackground: background,
      compositeTitleBackground: surfaceDeep,
      compositeBorder: frameBorder,
      altBackground: surfaceDeep,
      transitionColor: frameBorder,
      transitionLabelColor: foreground,
      taskBkgColor: secondary,
      taskBorderColor: frameBorder,
      taskTextColor: foreground,
      taskTextOutsideColor: foreground,
      taskTextDarkColor: foreground,
      taskTextLightColor: foreground,
      activeTaskBkgColor: surfaceDeep,
      activeTaskBorderColor: primary,
      doneTaskBkgColor: muted,
      doneTaskBorderColor: border,
      critBkgColor: surfaceDeep,
      critBorderColor: statusDanger,
      sectionBkgColor: surfaceDeep,
      sectionBkgColor2: card,
      altSectionBkgColor: background,
      excludeBkgColor: muted,
      gridColor: border,
      todayLineColor: statusDanger,
      vertLineColor: statusInfo,
      errorBkgColor: surfaceDeep,
      errorTextColor: statusDanger,
      rowOdd: card,
      rowEven: surfaceDeep,
      attributeBackgroundColorOdd: card,
      attributeBackgroundColorEven: surfaceDeep,
      classText: foreground,
      pie1: statusInfo,
      pie2: statusSuccess,
      pie3: statusWarning,
      pie4: statusDanger,
      pie5: frameBorder,
      pie6: mutedForeground,
      pie7: statusInfo,
      pie8: statusSuccess,
      pie9: statusWarning,
      pie10: statusDanger,
      pie11: frameBorder,
      pie12: mutedForeground,
      pieTitleTextColor: foreground,
      pieLegendTextColor: foreground,
      pieSectionTextColor: statusInfoForeground,
      fontSize: "13px",
      fontFamily: "'JetBrains Mono', var(--font-geist-mono), monospace",
    },
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: "basis" as const,
      padding: 15,
    },
    maxTextSize: 90000,
    sequence: {
      useMaxWidth: true,
    },
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function classifyError(raw: unknown): DiagramError {
  if (raw && typeof raw === "object" && "code" in raw) {
    return raw as DiagramError
  }
  const msg =
    raw instanceof Error
      ? raw.message
      : typeof raw === "string"
        ? raw
        : "Unknown render error"
  return { code: "UNKNOWN", message: msg }
}

function sanitizeChart(raw: string): string {
  // Decode common HTML entities mermaid chokes on
  return raw
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\\N/g, "\n")
    .replace(/\\n/gi, "\n")
    .trim()
}

// ─── Component ────────────────────────────────────────────────────────────────

export function MermaidDiagram({ chart, id, className }: MermaidDiagramProps) {
  const { activeTheme, activeThemeId } = useColorTheme()
  const mermaidConfig = useMemo(() => getMermaidConfig(activeTheme), [activeTheme])
  const containerRef = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<string>("")
  const [error, setError] = useState<DiagramError | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)
    setSvg("")

    // Always use a unique sanitized render ID so Mermaid 11 never reuses stale SVG <defs> on theme swaps
    globalRenderSeq += 1
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "-") || "diagram"
    const renderId = `mld-${safeId}-${globalRenderSeq}`

    let timeoutHandle: ReturnType<typeof setTimeout> | null = null

    const run = async () => {
      // ── Error Case 1: SSR guard ──────────────────────────────────────────
      if (typeof window === "undefined") return

      // ── Error Case 2: Empty chart ────────────────────────────────────────
      const clean = sanitizeChart(chart)
      if (!clean) {
        if (!cancelled) {
          setError({ code: "SYNTAX_ERROR", message: "Diagram code is empty." })
          setIsLoading(false)
        }
        return
      }

      // ── Error Case 3: Security scan ──────────────────────────────────────
      if (SECURITY_PATTERNS.some((p) => p.test(clean))) {
        if (!cancelled) {
          setError({
            code: "SECURITY_VIOLATION",
            message: "Diagram contains disallowed content.",
            details: "Remove script tags, event handlers, or javascript: URIs.",
          })
          setIsLoading(false)
        }
        return
      }

      // ── Error Case 4: Unsupported diagram type ───────────────────────────
      const firstToken = clean.split(/\s+/)[0].toLowerCase()
      const supported = SUPPORTED_TYPES.some((t) =>
        firstToken.startsWith(t.toLowerCase())
      )
      if (!supported) {
        if (!cancelled) {
          setError({
            code: "UNSUPPORTED_DIAGRAM",
            message: `Diagram type "${firstToken}" is not supported.`,
            details: `Supported: ${SUPPORTED_TYPES.join(", ")}`,
          })
          setIsLoading(false)
        }
        return
      }

      // ── Error Case 5: Mermaid library not loaded ─────────────────────────
      let mermaid: typeof import("mermaid").default
      try {
        const mod = await import("mermaid")
        mermaid = mod.default
      } catch (e) {
        if (!cancelled) {
          setError({
            code: "INITIALIZATION_FAILED",
            message: "Failed to load Mermaid library.",
            details: String(e),
          })
          setIsLoading(false)
        }
        return
      }

      if (cancelled) return

      // Initialize dynamically from activeTheme.tokens (strict securityLevel preserved)
      try {
        mermaid.initialize(mermaidConfig)
      } catch (e) {
        // Non-fatal — continue with whatever state mermaid is in
        logger.warn("[MermaidDiagram] initialize warning:", e)
      }

      // ── Error Case 6: Syntax validation ─────────────────────────────────
      try {
        await mermaid.parse(clean)
      } catch (parseErr: unknown) {
        if (cancelled) return
        const msg =
          parseErr instanceof Error ? parseErr.message : String(parseErr)
        setError({
          code: "SYNTAX_ERROR",
          message: "Invalid Mermaid syntax.",
          details: msg,
        })
        setIsLoading(false)
        return
      }

      if (cancelled) return

      // ── Error Case 7: Render timeout ─────────────────────────────────────
      let timedOut = false
      timeoutHandle = setTimeout(() => {
        timedOut = true
        if (!cancelled) {
          setError({
            code: "RENDER_TIMEOUT",
            message: "Diagram took too long to render.",
            details: `Timed out after ${RENDER_TIMEOUT_MS / 1000}s. Simplify the diagram.`,
          })
          setIsLoading(false)
        }
      }, RENDER_TIMEOUT_MS)

      // ── Render ────────────────────────────────────────────────────────────
      try {
        const { svg: renderedSvg } = await mermaid.render(renderId, clean)

        if (timeoutHandle) clearTimeout(timeoutHandle)
        if (timedOut || cancelled) return

        // Post-process SVG: remove fixed dimensions, let CSS control sizing
        const processed = renderedSvg
          .replace(/ height="[^"]*"/, "")
          .replace(/ width="[^"]*"/, "")
          .replace(/<svg /, '<svg preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;max-height:100%;display:block;" ')

        setSvg(processed)
        setError(null)
      } catch (renderErr: unknown) {
        if (timeoutHandle) clearTimeout(timeoutHandle)
        if (timedOut || cancelled) return
        setError(classifyError(renderErr))
      } finally {
        if (!timedOut && !cancelled) {
          setIsLoading(false)
        }
      }
    }

    run()

    return () => {
      cancelled = true
      if (timeoutHandle) clearTimeout(timeoutHandle)
      // Error Case 8: Cleanup on unmount — prevent stale SVG injection
      if (containerRef.current) containerRef.current.innerHTML = ""
    }
  }, [chart, id, activeThemeId, mermaidConfig])

  // ── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div
        className={`mermaid-container flex items-center justify-center min-h-[200px] bg-card border-2 border-frame ink-frame-sm rounded-sm p-4 ${className ?? ""}`}
        role="status"
        aria-live="polite"
        aria-label="Loading diagram"
      >
        <div className="text-center space-y-3">
          <div
            className="mx-auto w-8 h-8 border-2 border-status-warning border-t-transparent rounded-full animate-spin"
            aria-hidden="true"
          />
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            COMPILING_DIAGRAM...
          </p>
        </div>
      </div>
    )
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div
        className={`mermaid-container min-h-[200px] bg-card border-2 border-frame border-l-4 border-l-status-danger ink-frame-sm rounded-sm p-4 space-y-3 ${className ?? ""}`}
        role="alert"
        aria-label="Diagram error"
      >
        <div className="flex items-start gap-3">
          <WarningIcon className="w-5 h-5 text-status-danger mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0 space-y-1">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-status-danger font-bold">
              DIAGRAM_ERR: {error.code.replace(/_/g, " ")}
            </p>
            <p className="font-mono text-xs text-foreground break-words">{error.message}</p>
            {error.details && (
              <details className="mt-2">
                <summary className="font-mono text-[10px] tracking-widest uppercase text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none focus-ring rounded-sm">
                  SHOW_DETAILS
                </summary>
                <pre className="mt-2 font-mono text-[11px] bg-surface-deep border border-border rounded-sm p-3 overflow-x-auto text-muted-foreground leading-relaxed">
                  {error.details}
                </pre>
              </details>
            )}
          </div>
        </div>
        <details>
          <summary className="font-mono text-[10px] tracking-widest uppercase text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none focus-ring rounded-sm">
            VIEW_SOURCE
          </summary>
          <pre className="mt-2 font-mono text-[11px] bg-surface-deep border border-border rounded-sm p-3 overflow-x-auto text-foreground leading-relaxed">
            {chart}
          </pre>
        </details>
      </div>
    )
  }

  // ── Success: inject SVG ────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className={`mermaid-container w-full overflow-x-auto rounded-sm ${className ?? ""}`}
      role="img"
      aria-label="Diagram visualization"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG is generated by mermaid with strict security level
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

// ─── Icon ─────────────────────────────────────────────────────────────────────

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
        clipRule="evenodd"
      />
    </svg>
  )
}

// ─── TypeScript global augmentation ──────────────────────────────────────────
// Error Case 9: Ensures window.mermaid is typed if used from global scope.
declare global {
  interface Window {
    mermaid?: typeof import("mermaid").default
  }
}
