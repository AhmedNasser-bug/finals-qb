"use client"

import { useEffect, useLayoutEffect, useState, type RefObject } from "react"

export interface NodePopoverAnchor {
  left: number
  top: number
  side: "left" | "right"
  beakOffsetY: number
}

interface AnchoredState {
  nodeId: string
  anchor: NodePopoverAnchor
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect

function escapeAttrValue(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value)
  }
  return value.replace(/["\\]/g, "\\$&")
}

export function useNodePopoverPosition(
  containerRef: RefObject<HTMLDivElement | null>,
  selectedNodeId: string | null,
  layoutKey?: string | number
): NodePopoverAnchor | null {
  const [state, setState] = useState<AnchoredState | null>(null)

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined" || !selectedNodeId) {
      setState(null)
      return
    }

    const update = () => {
      const container = containerRef.current
      if (window.innerWidth < 768 || !container) return setState(null)

      const nodeEl = container.querySelector(
        `[data-roadmap-node-id="${escapeAttrValue(selectedNodeId)}"]`
      )
      if (!nodeEl) return setState(null)

      const nodeRect = nodeEl.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()
      if (containerRect.width <= 0) return setState(null)

      const bubbleW = Math.min(384, containerRect.width - 24)
      const gap = 16
      const nodeLeft = nodeRect.left - containerRect.left
      const nodeRight = nodeRect.right - containerRect.left
      const nodeCenterX = nodeLeft + nodeRect.width / 2
      const nodeCenterY = nodeRect.top - containerRect.top + nodeRect.height / 2
      const fitsRight = nodeRight + gap + bubbleW <= containerRect.width - 12
      const fitsLeft = nodeLeft - gap - bubbleW >= 12

      let side: "left" | "right"
      let rawLeft: number

      if (nodeCenterX <= containerRect.width * 0.52 && fitsRight) {
        side = "right"
        rawLeft = nodeRight + gap
      } else if (fitsLeft) {
        side = "left"
        rawLeft = nodeLeft - gap - bubbleW
      } else if (fitsRight) {
        side = "right"
        rawLeft = nodeRight + gap
      } else {
        rawLeft = Math.max(12, Math.min(containerRect.width - bubbleW - 12, nodeCenterX - bubbleW / 2))
        side = nodeCenterX <= containerRect.width / 2 ? "right" : "left"
      }

      const left = Math.round(rawLeft)
      const top = Math.round(Math.max(76, nodeCenterY - 88))
      const beakOffsetY = Math.max(28, Math.min(156, Math.round(nodeCenterY - top)))

      setState((prev) =>
        prev?.nodeId === selectedNodeId &&
        prev.anchor.left === left &&
        prev.anchor.top === top &&
        prev.anchor.side === side &&
        prev.anchor.beakOffsetY === beakOffsetY
          ? prev
          : { nodeId: selectedNodeId, anchor: { left, top, side, beakOffsetY } }
      )
    }

    update()
    window.addEventListener("resize", update)
    const container = containerRef.current
    const observer =
      container && typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null
    if (observer && container) observer.observe(container)

    return () => {
      window.removeEventListener("resize", update)
      observer?.disconnect()
    }
  }, [containerRef, selectedNodeId, layoutKey])

  return state && state.nodeId === selectedNodeId ? state.anchor : null
}
