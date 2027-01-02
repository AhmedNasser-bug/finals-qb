export interface TrailPoint {
  x: number
  y: number
}

export interface PirateSegment {
  mainD: string
  sketchD: string
}

function wobble(seed: number, step: number): number {
  const s = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453
  return (s - Math.floor(s)) * 2 - 1
}

/**
 * Generates a curvy, messy hand-drawn cubic-bezier pirate treasure map path
 * between two coordinates plus a faint slightly offset double-inked sketch pass.
 */
export function buildPirateSegmentPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number
): PirateSegment {
  const dx = x2 - x1
  const dy = y2 - y1
  const dist = Math.hypot(dx, dy) || 1
  // Unit perpendicular vector for organic S-curve meander
  const nx = -dy / dist
  const ny = dx / dist
  const sign = seed % 2 === 0 ? 1 : -1

  const amp1 = sign * (22 + Math.abs(wobble(seed, 1)) * 26)
  const amp2 = -sign * (18 + Math.abs(wobble(seed, 2)) * 28)

  const c1x = x1 + dx * 0.28 + nx * amp1
  const c1y = y1 + dy * 0.28 + ny * amp1
  const c2x = x1 + dx * 0.72 + nx * amp2
  const c2y = y1 + dy * 0.72 + ny * amp2

  const mainD = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`

  const j1 = wobble(seed, 3) * 5.5
  const j2 = wobble(seed, 4) * 5.5
  const sketchD = `M ${(x1 + j1 * 0.4).toFixed(1)} ${(y1 - j2 * 0.3).toFixed(1)} C ${(c1x - j2).toFixed(1)} ${(c1y + j1).toFixed(1)}, ${(c2x + j1).toFixed(1)} ${(c2y - j2).toFixed(1)}, ${(x2 - j2 * 0.4).toFixed(1)} ${(y2 + j1 * 0.3).toFixed(1)}`

  return { mainD, sketchD }
}

/**
 * Builds the inter-unit treasure map connector bridge (viewBox 0 0 480 88)
 * linking the prior unit's exit edge directly into the next unit's entry edge.
 */
export function buildInterUnitBridge(
  exitX: number,
  entryX: number,
  zoneIndex: number
): PirateSegment & { midX: number; midY: number } {
  const seg = buildPirateSegmentPath(exitX, 0, entryX, 88, zoneIndex * 17 + 5)
  const midX = (exitX + entryX) / 2 + wobble(zoneIndex * 7, 9) * 18
  const midY = 44
  return { ...seg, midX, midY }
}
