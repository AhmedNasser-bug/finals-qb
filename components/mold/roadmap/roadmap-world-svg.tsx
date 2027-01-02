"use client"

import React from "react"
import { MOOD_BADGE_META } from "@/lib/roadmap/roadmap-icons"
import type { RoadmapNode, RoadmapZone } from "@/lib/roadmap/roadmap-engine"
import { buildInterUnitBridge, buildPirateSegmentPath } from "@/lib/roadmap/treasure-trail"
import { RoadmapIcon } from "@/components/mold/roadmap/roadmap-icon"
import { InkFancyRunnerIllustration } from "@/components/mold/roadmap/roadmap-doodles"
import { cn } from "@/lib/utils"

export type RoadmapTourPhase = "overview" | "locate" | "ready" | "done"

interface RoadmapWorldSvgProps {
  zones: RoadmapZone[]
  selectedNodeId: string | null
  tourPhase: RoadmapTourPhase
  onNodeSelect: (node: RoadmapNode) => void
  onLockedTap?: (node: RoadmapNode) => void
}

function getZoneNodeX(node: RoadmapNode, i: number): number {
  const isSpecial = node.kind === "milestone" || node.kind === "final"
  return isSpecial ? 240 : i % 2 === 0 ? 148 : 332
}

/**
 * Spacious vertical winding pirate treasure-map roadmap with continuous
 * curvy hand-drawn trails linking every node AND every inter-concept milestone.
 */
export function RoadmapWorldSvg({
  zones,
  selectedNodeId,
  tourPhase,
  onNodeSelect,
  onLockedTap,
}: RoadmapWorldSvgProps) {
  const patternId = React.useId().replace(/:/g, "")

  return (
    <div className="w-full max-w-2xl mx-auto space-y-0 pb-8">
      {zones.map((zone, zoneArrIdx) => {
        const nodeCount = zone.nodes.length
        const stepY = 174
        const topPad = 76
        const bottomPad = 68
        const svgHeight = Math.max(220, topPad + Math.max(0, nodeCount - 1) * stepY + bottomPad)

        const points = zone.nodes.map((node, i) => ({
          x: getZoneNodeX(node, i),
          y: topPad + i * stepY,
          node,
        }))

        const firstPt = points[0]
        const lastPt = points[points.length - 1]
        const hasPrev = zoneArrIdx > 0
        const hasNext = zoneArrIdx < zones.length - 1

        const prevZone = hasPrev ? zones[zoneArrIdx - 1] : null
        const prevLastIdx = prevZone ? Math.max(0, prevZone.nodes.length - 1) : 0
        const prevExitX = prevZone && prevZone.nodes[prevLastIdx]
          ? getZoneNodeX(prevZone.nodes[prevLastIdx], prevLastIdx)
          : 240

        const nextZone = hasNext ? zones[zoneArrIdx + 1] : null
        const nextEntryX = nextZone && nextZone.nodes[0]
          ? getZoneNodeX(nextZone.nodes[0], 0)
          : 240

        const segments = points.slice(0, -1).map((a, i) => {
          const b = points[i + 1]
          return {
            key: `seg-${a.node.id}`,
            done: a.node.status === "done",
            ...buildPirateSegmentPath(a.x, a.y, b.x, b.y, zone.index * 31 + i * 7 + 3),
          }
        })

        // Outgoing stub from last node to bottom edge of this zone SVG
        const exitSeg = hasNext && lastPt
          ? buildPirateSegmentPath(lastPt.x, lastPt.y, lastPt.x, svgHeight, zone.index * 29 + 11)
          : null

        // Incoming stub from top edge of this zone SVG into first node
        const entrySeg = hasPrev && firstPt
          ? buildPirateSegmentPath(firstPt.x, 0, firstPt.x, firstPt.y, zone.index * 23 + 13)
          : null

        // Inter-unit curvy treasure bridge linking this zone's exit to the next zone's entry
        const bridge = hasNext && lastPt
          ? buildInterUnitBridge(lastPt.x, nextEntryX, zone.index)
          : null

        const isUnitClear = zone.milestoneDone
        const hasMilestone = zone.nodes.some((n) => n.kind === "milestone")
        const statusText = zone.isFinalZone
          ? isUnitClear
            ? "CROWNED"
            : "FINAL EXAM"
          : `${zone.completedLevels}/${zone.totalLevels} ${zone.totalLevels === 1 ? "LEVEL" : "LEVELS"}${isUnitClear ? " · CLEAR ✓" : hasMilestone ? " · MILESTONE" : ""}`

        return (
          <React.Fragment key={zone.id}>
            <section
              aria-label={zone.title}
              data-tour-target={zone.index === 0 ? "unit-01" : undefined}
              className="relative scroll-mt-36"
            >
              {/* Airy Open-Parchment Unit Divider */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-2 mb-1 px-2 border-b-2 border-dashed border-frame/30 bg-background/85">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "ink-stamp text-[10px] px-2 py-0.5 whitespace-nowrap",
                      zone.isFinalZone
                        ? "bg-foreground text-background border-frame"
                        : isUnitClear
                          ? "bg-status-success text-status-success-foreground border-frame"
                          : "bg-accent text-accent-foreground border-frame"
                    )}
                  >
                    {zone.isFinalZone ? "FINALE" : `UNIT ${String(zone.index + 1).padStart(2, "0")}`}
                  </span>
                  <h2 className="font-serif font-bold text-lg sm:text-xl text-foreground leading-tight break-words">
                    {zone.title}
                  </h2>
                </div>
                <span className="font-mono text-xs font-bold text-muted-foreground tabular-nums whitespace-nowrap">
                  {statusText}
                </span>
              </div>

              {/* Spacious Vertical Pirate Map SVG Trail */}
              <svg
                viewBox={`0 0 480 ${svgHeight}`}
                overflow="visible"
                className="w-full h-auto block select-none"
                role="group"
                aria-label={`${zone.title} levels`}
              >
                <defs>
                  <pattern
                    id={`vhatch-${patternId}-${zone.index}`}
                    width="6"
                    height="6"
                    patternTransform="rotate(-45)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line x1="0" y1="0" x2="0" y2="6" stroke="hsl(var(--frame-border))" strokeWidth="2" opacity="0.52" />
                  </pattern>
                </defs>

                {/* Soft spiral compass doodle */}
                <g
                  transform={`translate(${zone.index % 2 === 0 ? 426 : 56}, ${Math.round(svgHeight * 0.45)}) scale(0.62)`}
                  opacity="0.2"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0 C6 -12, 22 -8, 18 6 C14 20, -8 22, -16 6 C-24 -12, -2 -28, 20 -20"
                    fill="none"
                    stroke="hsl(var(--accent))"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    className="ink-boil"
                  />
                </g>

                {/* Incoming trail from previous unit bridge */}
                {entrySeg && (
                  <g aria-hidden="true">
                    <path
                      d={entrySeg.sketchD}
                      fill="none"
                      stroke="hsl(var(--muted-foreground))"
                      strokeWidth="1.6"
                      strokeDasharray="6 9"
                      opacity="0.28"
                    />
                    <path
                      d={entrySeg.mainD}
                      fill="none"
                      stroke={prevZone?.milestoneDone ? "hsl(var(--status-success))" : "hsl(var(--muted-foreground))"}
                      strokeWidth={prevZone?.milestoneDone ? "4.6" : "3.6"}
                      strokeLinecap="round"
                      strokeDasharray={prevZone?.milestoneDone ? undefined : "11 7 5 9 14 7"}
                      opacity={prevZone?.milestoneDone ? "0.9" : "0.58"}
                      className="ink-boil"
                    />
                  </g>
                )}

                {/* Intra-unit curvy pirate segments */}
                {segments.map((seg) => (
                  <g key={seg.key} aria-hidden="true">
                    <path
                      d={seg.sketchD}
                      fill="none"
                      stroke="hsl(var(--muted-foreground))"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeDasharray="6 10"
                      opacity="0.3"
                    />
                    <path
                      d={seg.mainD}
                      fill="none"
                      stroke={seg.done ? "hsl(var(--status-success))" : "hsl(var(--muted-foreground))"}
                      strokeWidth={seg.done ? "5" : "3.8"}
                      strokeLinecap="round"
                      strokeDasharray={
                        seg.done
                          ? undefined
                          : tourPhase === "overview"
                            ? "900"
                            : "11 7 5 9 14 7"
                      }
                      opacity={seg.done ? "0.95" : "0.6"}
                      className={tourPhase === "overview" && !seg.done ? "animate-ink-draw" : "ink-boil"}
                    />
                  </g>
                ))}

                {/* Outgoing trail to inter-unit bridge */}
                {exitSeg && (
                  <g aria-hidden="true">
                    <path
                      d={exitSeg.sketchD}
                      fill="none"
                      stroke="hsl(var(--muted-foreground))"
                      strokeWidth="1.6"
                      strokeDasharray="6 9"
                      opacity="0.28"
                    />
                    <path
                      d={exitSeg.mainD}
                      fill="none"
                      stroke={isUnitClear ? "hsl(var(--status-success))" : "hsl(var(--muted-foreground))"}
                      strokeWidth={isUnitClear ? "4.6" : "3.6"}
                      strokeLinecap="round"
                      strokeDasharray={isUnitClear ? undefined : "11 7 5 9 14 7"}
                      opacity={isUnitClear ? "0.9" : "0.58"}
                      className="ink-boil"
                    />
                  </g>
                )}

                {/* Archway Doors */}
                {points.map(({ x, y, node }) => {
                  const done = node.status === "done"
                  const active = node.status === "active"
                  const locked = node.status === "locked"
                  const isSelected = selectedNodeId === node.id
                  const meta = MOOD_BADGE_META[node.mood]

                  const w = node.isFinal ? 88 : node.isBoss ? 84 : 74
                  const h = node.isFinal ? 88 : node.isBoss ? 82 : 74
                  const hw = w / 2
                  const iconSize = node.isFinal ? 56 : node.isBoss ? 52 : 46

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
                    ? `M ${-hw} 0 L ${-hw} ${-h + 24} L ${-hw + 9} ${-h} L ${-hw / 2} ${-h + 12} L 0 ${-h - 9} L ${hw / 2} ${-h + 12} L ${hw - 9} ${-h} L ${hw} ${-h + 24} L ${hw} 0 Z`
                    : `M ${-hw} 0 L ${-hw} ${-h + 30} Q ${-hw} ${-h} 0 ${-h} Q ${hw} ${-h} ${hw} ${-h + 30} L ${hw} 0 Z`

                  const ledgeW = w + 22
                  const lhw = ledgeW / 2

                  const handleActivate = () => {
                    if (locked) onLockedTap?.(node)
                    else onNodeSelect(node)
                  }

                  const runnerOnRight = x <= 260
                  const runnerX = runnerOnRight ? hw + 18 : -hw - 70
                  const bubbleTag = node.isFinal
                    ? "FINALE!"
                    : node.isBoss
                      ? "MILESTONE!"
                      : meta.calloutTag
                  const bubbleW = bubbleTag.length > 7 ? 94 : 68
                  const bubbleX = runnerOnRight ? hw + 14 : -hw - bubbleW - 10

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${x}, ${y + 26})`}
                      role="button"
                      tabIndex={0}
                      data-roadmap-active={active ? "true" : undefined}
                      data-roadmap-node-id={node.id}
                      aria-label={`${node.title} — ${node.questionCount} ${node.questionCount === 1 ? "question" : "questions"} — ${meta.label}${locked ? " (locked)" : done ? " (completed)" : " (next step)"}`}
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
                      className="outline-none scroll-mt-36"
                      style={{ cursor: locked ? "not-allowed" : "pointer" }}
                    >
                      {(active || isSelected) && (
                        <path
                          d={archD}
                          transform="translate(0, 3) scale(1.16)"
                          fill="none"
                          stroke={isSelected ? "hsl(var(--frame-border))" : "hsl(var(--primary))"}
                          strokeWidth="5.5"
                          opacity="0.72"
                          className={tourPhase === "ready" ? "motion-safe:animate-ping" : "motion-safe:animate-pulse"}
                          aria-hidden="true"
                        />
                      )}

                      <path
                        d={archD}
                        transform="translate(8, 7)"
                        fill={`url(#vhatch-${patternId}-${zone.index})`}
                        opacity={locked ? 0.25 : 0.85}
                        aria-hidden="true"
                      />

                      {node.isFinal && (
                        <g className="ink-boil-twitch" aria-hidden="true">
                          <line x1={-hw + 8} y1={-h + 12} x2={-hw + 8} y2={-h - 24} stroke="hsl(var(--frame-border))" strokeWidth="2.6" strokeLinecap="round" />
                          <path d={`M ${-hw + 8} ${-h - 24} L ${-hw + 30} ${-h - 17} L ${-hw + 8} ${-h - 10} Z`} fill="hsl(var(--primary))" stroke="hsl(var(--frame-border))" strokeWidth="2" />
                          <line x1={hw - 8} y1={-h + 12} x2={hw - 8} y2={-h - 24} stroke="hsl(var(--frame-border))" strokeWidth="2.6" strokeLinecap="round" />
                          <path d={`M ${hw - 8} ${-h - 24} L ${hw - 30} ${-h - 17} L ${hw - 8} ${-h - 10} Z`} fill="hsl(var(--primary))" stroke="hsl(var(--frame-border))" strokeWidth="2" />
                        </g>
                      )}

                      <path
                        d={archD}
                        fill={archFill}
                        stroke={strokeCol}
                        strokeWidth={active ? 3.2 : 2.6}
                        strokeLinejoin="round"
                        strokeDasharray={locked ? "6 4" : undefined}
                        className={locked ? "" : "ink-boil"}
                      />

                      <svg
                        x={-iconSize / 2}
                        y={-iconSize - 10}
                        width={iconSize}
                        height={iconSize}
                        overflow="visible"
                        opacity={locked ? 0.62 : 1}
                        aria-hidden="true"
                      >
                        <RoadmapIcon id={node.icon.id} boil={locked ? "none" : "twitch"} className="w-full h-full" />
                      </svg>

                      <rect
                        x={-lhw}
                        y="-1"
                        width={ledgeW}
                        height="11"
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

                      {done && (
                        <g aria-hidden="true">
                          <circle
                            cx={hw - 2}
                            cy={-h + 8}
                            r="11.5"
                            fill="hsl(var(--status-success))"
                            stroke="hsl(var(--card))"
                            strokeWidth="2"
                          />
                          <text
                            x={hw - 2}
                            y={-h + 12.5}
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

                      <text
                        x="0"
                        y="29"
                        textAnchor="middle"
                        fill="hsl(var(--foreground))"
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="700"
                        fontSize="13"
                      >
                        {node.shortTitle}
                      </text>
                      <text
                        x="0"
                        y="47"
                        textAnchor="middle"
                        fill={
                          locked
                            ? "hsl(var(--muted-foreground))"
                            : node.mood === "chill"
                              ? "hsl(var(--status-success))"
                              : node.mood === "aggressive"
                                ? "hsl(var(--status-danger))"
                                : "hsl(var(--frame-border))"
                        }
                        fontFamily="var(--font-mono), monospace"
                        fontWeight="700"
                        fontSize="12"
                      >
                        {node.isFinal
                          ? `FINAL · ${node.questionCount} ${node.questionCount === 1 ? "Q" : "QS"}`
                          : node.isBoss
                            ? `MILESTONE · ${node.questionCount} ${node.questionCount === 1 ? "Q" : "QS"}`
                            : node.recommendedMode === "flashcards"
                              ? `${node.questionCount} ${node.questionCount === 1 ? "CARD" : "CARDS"} · ${meta.label}`
                              : `${node.questionCount} ${node.questionCount === 1 ? "Q" : "QS"} · ${meta.label}`}
                      </text>

                      {active && (
                        <g aria-hidden="true" style={{ pointerEvents: "none" }}>
                          <svg
                            x={runnerX}
                            y={-64}
                            width="52"
                            height="72"
                            overflow="visible"
                            className="animate-ink-snap"
                          >
                            <InkFancyRunnerIllustration className="w-full h-full" />
                          </svg>
                          <g transform={`translate(${bubbleX}, -92)`}>
                            <rect
                              x="0"
                              y="0"
                              width={bubbleW}
                              height="24"
                              rx="4"
                              fill="hsl(var(--card))"
                              stroke="hsl(var(--frame-border))"
                              strokeWidth="2"
                            />
                            <text
                              x={bubbleW / 2}
                              y="16"
                              textAnchor="middle"
                              fill="hsl(var(--foreground))"
                              fontFamily="var(--font-mono), monospace"
                              fontWeight="700"
                              fontSize="12"
                            >
                              {bubbleTag}
                            </text>
                          </g>
                        </g>
                      )}
                    </g>
                  )
                })}
              </svg>
            </section>

            {/* Inter-unit curvy messy pirate treasure-map bridge */}
            {bridge && (
              <div className="relative w-full pointer-events-none" aria-hidden="true">
                <svg
                  viewBox="0 0 480 88"
                  overflow="visible"
                  className="w-full h-auto block select-none"
                >
                  <path
                    d={bridge.sketchD}
                    fill="none"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth="1.6"
                    strokeDasharray="6 9"
                    opacity="0.3"
                  />
                  <path
                    d={bridge.mainD}
                    fill="none"
                    stroke={isUnitClear ? "hsl(var(--status-success))" : "hsl(var(--muted-foreground))"}
                    strokeWidth={isUnitClear ? "4.8" : "3.8"}
                    strokeLinecap="round"
                    strokeDasharray={isUnitClear ? undefined : "11 7 5 9 14 7"}
                    opacity={isUnitClear ? "0.92" : "0.6"}
                    className="ink-boil"
                  />
                  {/* Tiny hand-drawn pirate map waypoint cross */}
                  <g transform={`translate(${bridge.midX}, ${bridge.midY})`} opacity={isUnitClear ? "0.9" : "0.45"}>
                    <path
                      d="M -6 -6 L 6 6 M 6 -6 L -6 6"
                      stroke={isUnitClear ? "hsl(var(--status-success))" : "hsl(var(--accent))"}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </div>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
