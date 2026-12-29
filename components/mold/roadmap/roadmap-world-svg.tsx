"use client"

import React from "react"
import { MOOD_BADGE_META } from "@/lib/roadmap/roadmap-icons"
import type { RoadmapNode } from "@/lib/roadmap/roadmap-engine"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"
import { InkFancyRunnerIllustration } from "@/components/mold/roadmap/roadmap-doodles"

export type RoadmapIntroPhase = "trail" | "focus" | "callout" | "ready"

interface RoadmapWorldSvgProps {
  nodes: RoadmapNode[]
  activeNodeIndex: number
  selectedNodeId: string | null
  introPhase: RoadmapIntroPhase
  onNodeSelect: (node: RoadmapNode) => void
  onLockedTap?: (node: RoadmapNode) => void
}

const NODE_SLOTS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 96, y: 122 },
  { x: 280, y: 92 },
  { x: 486, y: 112 },
  { x: 696, y: 126 },
  { x: 616, y: 286 },
  { x: 372, y: 298 },
  { x: 132, y: 282 },
]

function getSlotsForCount(count: number): Array<{ x: number; y: number }> {
  if (count <= 4) {
    return [
      { x: 128, y: 158 },
      { x: 326, y: 108 },
      { x: 528, y: 214 },
      { x: 706, y: 148 },
    ]
  }
  if (count === 5) {
    return [
      { x: 104, y: 148 },
      { x: 280, y: 98 },
      { x: 468, y: 136 },
      { x: 656, y: 118 },
      { x: 540, y: 288 },
    ]
  }
  if (count === 6) {
    return [
      { x: 100, y: 124 },
      { x: 292, y: 94 },
      { x: 500, y: 114 },
      { x: 696, y: 132 },
      { x: 540, y: 288 },
      { x: 264, y: 288 },
    ]
  }
  return NODE_SLOTS.slice(0, count)
}

function buildTrailPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    const mx = Math.round((a.x + b.x) / 2)
    const my = Math.round((a.y + b.y) / 2 + (i % 2 === 0 ? -28 : 22))
    d += ` Q ${mx} ${my} ${b.x} ${b.y}`
  }
  return d
}

export function RoadmapWorldSvg({
  nodes,
  activeNodeIndex,
  selectedNodeId,
  introPhase,
  onNodeSelect,
  onLockedTap,
}: RoadmapWorldSvgProps) {
  const slots = getSlotsForCount(nodes.length)
  const trailD = buildTrailPath(slots)
  const activeSlot = slots[activeNodeIndex] ?? slots[0]
  const activeNode = nodes[activeNodeIndex] ?? nodes[0]
  const patternId = React.useId().replace(/:/g, "")
  const showRunner = introPhase !== "trail"

  const runnerX = activeSlot ? (activeSlot.x > 560 ? activeSlot.x - 94 : activeSlot.x + 42) : 100
  const runnerY = activeSlot ? activeSlot.y - 34 : 100
  const bubbleX = activeSlot ? (activeSlot.x > 560 ? activeSlot.x - 134 : activeSlot.x + 50) : 100
  const bubbleY = activeSlot ? activeSlot.y - 68 : 54

  return (
    <svg
      viewBox="0 0 820 390"
      overflow="visible"
      className="w-full min-w-[600px] h-auto block select-none"
      role="group"
      aria-label="Fancy Pants adaptive mastery roadmap"
    >
      <defs>
        <pattern
          id={`hatch-${patternId}`}
          width="6"
          height="6"
          patternTransform="rotate(-45)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="6" stroke="hsl(var(--frame-border))" strokeWidth="2" opacity="0.58" />
        </pattern>
      </defs>

      {/* Subtle sketchbook swirl atmosphere */}
      {[
        { cx: 192, cy: 186, s: 0.68 },
        { cx: 602, cy: 52, s: 0.56 },
        { cx: 760, cy: 252, s: 0.64 },
        { cx: 48, cy: 344, s: 0.56 },
      ].map((sw, idx) => (
        <g key={idx} transform={`translate(${sw.cx},${sw.cy}) scale(${sw.s})`} opacity="0.22" aria-hidden="true">
          <path
            d="M0 0 C6 -12, 22 -8, 18 6 C14 20, -8 22, -16 6 C-24 -12, -2 -28, 20 -20"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="3.6"
            strokeLinecap="round"
            className="ink-boil"
          />
        </g>
      ))}

      {/* Crisp unfiltered mood zone annotations */}
      <text
        x="186"
        y="34"
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontFamily="var(--font-mono), monospace"
        fontStyle="italic"
        fontSize="12"
      >
        ~ chill warmup ~
      </text>
      <text
        x="592"
        y="36"
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontFamily="var(--font-mono), monospace"
        fontStyle="italic"
        fontSize="12"
      >
        boss &amp; timed doors
      </text>

      {/* Hand-drawn S-curve platformer trail */}
      <path
        d={trailD}
        fill="none"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray="1 16"
        opacity="0.24"
        className="ink-boil"
        aria-hidden="true"
      />
      <path
        d={trailD}
        fill="none"
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeDasharray={introPhase === "trail" ? "900" : "12 9"}
        strokeDashoffset={introPhase === "trail" ? "0" : undefined}
        opacity="0.54"
        className={introPhase === "trail" ? "animate-ink-draw" : ""}
        aria-hidden="true"
      />

      {/* Completed jump arcs inked in archival success green */}
      {nodes.slice(0, Math.min(activeNodeIndex, nodes.length - 1)).map((_, idx) => {
        const a = slots[idx]
        const b = slots[idx + 1]
        if (!a || !b) return null
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2 - 22
        return (
          <path
            key={`arc-${idx}`}
            d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
            fill="none"
            stroke="hsl(var(--status-success))"
            strokeWidth="5.2"
            strokeLinecap="round"
            aria-hidden="true"
          />
        )
      })}

      {/* Archway Doors & Platforms */}
      {nodes.map((node, idx) => {
        const pos = slots[idx]
        if (!pos) return null
        const done = node.status === "done"
        const active = node.status === "active"
        const locked = node.status === "locked"
        const isSelected = selectedNodeId === node.id
        const meta = MOOD_BADGE_META[node.mood]

        const w = node.isFinal ? 82 : node.isBoss ? 78 : 70
        const h = node.isFinal ? 84 : node.isBoss ? 78 : 70
        const hw = w / 2
        const iconSize = node.isFinal ? 54 : node.isBoss ? 50 : 46

        const archFill = active
          ? "hsl(var(--primary))"
          : done
            ? "hsl(var(--card))"
            : "hsl(var(--surface-deep))"
        const strokeCol = locked
          ? "hsl(var(--muted-foreground))"
          : done
            ? "hsl(var(--status-success))"
            : "hsl(var(--frame-border))"

        const archD = node.isBoss
          ? `M ${-hw} 0 L ${-hw} ${-h + 24} L ${-hw + 8} ${-h} L ${-hw / 2} ${-h + 12} L 0 ${-h - 8} L ${hw / 2} ${-h + 12} L ${hw - 8} ${-h} L ${hw} ${-h + 24} L ${hw} 0 Z`
          : `M ${-hw} 0 L ${-hw} ${-h + 28} Q ${-hw} ${-h} 0 ${-h} Q ${hw} ${-h} ${hw} ${-h + 28} L ${hw} 0 Z`

        const ledgeW = w + 18
        const lhw = ledgeW / 2
        const handleActivate = () => {
          if (locked) {
            onLockedTap?.(node)
          } else {
            onNodeSelect(node)
          }
        }

        const labelColor =
          locked
            ? "hsl(var(--muted-foreground))"
            : node.mood === "chill"
              ? "hsl(var(--status-success))"
              : node.mood === "aggressive"
                ? "hsl(var(--status-danger))"
                : "hsl(var(--frame-border))"

        return (
          <g
            key={node.id}
            transform={`translate(${pos.x}, ${pos.y + 30})`}
            role="button"
            tabIndex={0}
            aria-label={`${node.title} — ${meta.label}${locked ? " (locked)" : done ? " (completed)" : " (next step)"}`}
            aria-disabled={locked || undefined}
            aria-pressed={isSelected || undefined}
            onClick={(e) => {
              e.stopPropagation()
              handleActivate()
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                handleActivate()
              }
            }}
            className="outline-none focus-visible:opacity-100 group"
            style={{ cursor: locked ? "not-allowed" : "pointer" }}
          >
            {/* Active pulsing spotlight ring */}
            {(active || isSelected) && (
              <path
                d={archD}
                transform="translate(0, 3) scale(1.14)"
                fill="none"
                stroke={isSelected ? "hsl(var(--frame-border))" : "hsl(var(--primary))"}
                strokeWidth="5"
                opacity="0.72"
                className={introPhase === "focus" ? "motion-safe:animate-ping" : "motion-safe:animate-pulse"}
                aria-hidden="true"
              />
            )}

            {/* Crosshatched diagonal sketchbook shadow */}
            <path
              d={archD}
              transform="translate(7, 6)"
              fill={`url(#hatch-${patternId})`}
              opacity={locked ? 0.28 : 0.85}
              aria-hidden="true"
            />

            {/* Twin Victory Gate pennants for Final node */}
            {node.isFinal && (
              <g className="ink-boil-twitch" aria-hidden="true">
                <line x1={-hw + 8} y1={-h + 12} x2={-hw + 8} y2={-h - 24} stroke="hsl(var(--frame-border))" strokeWidth="2.6" strokeLinecap="round" />
                <path d={`M ${-hw + 8} ${-h - 24} L ${-hw + 28} ${-h - 17} L ${-hw + 8} ${-h - 10} Z`} fill="hsl(var(--primary))" stroke="hsl(var(--frame-border))" strokeWidth="2" />
                <line x1={hw - 8} y1={-h + 12} x2={hw - 8} y2={-h - 24} stroke="hsl(var(--frame-border))" strokeWidth="2.6" strokeLinecap="round" />
                <path d={`M ${hw - 8} ${-h - 24} L ${hw - 28} ${-h - 17} L ${hw - 8} ${-h - 10} Z`} fill="hsl(var(--primary))" stroke="hsl(var(--frame-border))" strokeWidth="2" />
              </g>
            )}

            {/* Archway door */}
            <path
              d={archD}
              fill={archFill}
              stroke={strokeCol}
              strokeWidth={active ? 3.2 : 2.6}
              strokeLinejoin="round"
              strokeDasharray={locked ? "6 4" : undefined}
              className={locked ? "" : "ink-boil"}
            />

            {/* Nested SVG renders the exact shared 3-color RoadmapIcon inside the archway */}
            <svg
              x={-iconSize / 2}
              y={-iconSize - 9}
              width={iconSize}
              height={iconSize}
              overflow="visible"
              opacity={locked ? 0.62 : 1}
              aria-hidden="true"
            >
              <RoadmapIcon id={node.icon.id} boil={locked ? "none" : "twitch"} className="w-full h-full" />
            </svg>

            {/* Sketchbook ledge */}
            <rect
              x={-lhw}
              y={-1}
              width={ledgeW}
              height={10}
              rx="3"
              fill={
                active
                  ? "hsl(var(--frame-border))"
                  : done
                    ? "hsl(var(--status-success))"
                    : "hsl(var(--surface-deep))"
              }
              stroke={locked ? "hsl(var(--muted-foreground))" : "hsl(var(--frame-border))"}
              strokeWidth="2.2"
            />

            {/* Completion stamp */}
            {done && (
              <g aria-hidden="true">
                <circle
                  cx={hw - 2}
                  cy={-h + 8}
                  r="11"
                  fill="hsl(var(--status-success))"
                  stroke="hsl(var(--card))"
                  strokeWidth="2"
                />
                <text
                  x={hw - 2}
                  y={-h + 12}
                  textAnchor="middle"
                  fill="hsl(var(--status-success-foreground))"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="700"
                  fontSize="12"
                >
                  ✓
                </text>
              </g>
            )}

            {/* Recall % pill above unlocked doors */}
            {node.recallPct !== null && !locked && (
              <text
                x="0"
                y={-h - 10}
                textAnchor="middle"
                fill={node.recallPct < 70 ? "hsl(var(--status-danger))" : "hsl(var(--status-success))"}
                fontFamily="var(--font-mono), monospace"
                fontWeight="700"
                fontSize="12"
              >
                {node.recallPct}%
              </text>
            )}

            {/* Crisp unfiltered milestone label & mood tag */}
            <text
              x="0"
              y="26"
              textAnchor="middle"
              fill="hsl(var(--foreground))"
              fontFamily="var(--font-mono), monospace"
              fontWeight="700"
              fontSize="12"
            >
              {node.shortTitle}
            </text>
            <text
              x="0"
              y="42"
              textAnchor="middle"
              fill={labelColor}
              fontFamily="var(--font-mono), monospace"
              fontWeight="700"
              fontSize="12"
            >
              {meta.label}
            </text>
          </g>
        )
      })}

      {/* Fancy Pants spiky-haired stick runner perched beside active door */}
      {showRunner && activeNode && (
        <g aria-hidden="true" style={{ pointerEvents: "none" }}>
          <svg
            x={runnerX}
            y={runnerY}
            width="52"
            height="72"
            overflow="visible"
            className="animate-ink-snap"
          >
            <InkFancyRunnerIllustration className="w-full h-full" />
          </svg>
          <g transform={`translate(${bubbleX}, ${bubbleY})`}>
            <rect
              x="0"
              y="0"
              width="66"
              height="24"
              rx="4"
              fill="hsl(var(--card))"
              stroke="hsl(var(--frame-border))"
              strokeWidth="2"
            />
            <text
              x="33"
              y="16"
              textAnchor="middle"
              fill="hsl(var(--foreground))"
              fontFamily="var(--font-mono), monospace"
              fontWeight="700"
              fontSize="12"
            >
              {MOOD_BADGE_META[activeNode.mood].calloutTag}
            </text>
          </g>
        </g>
      )}
    </svg>
  )
}
