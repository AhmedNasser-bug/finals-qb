"use client"

import React from "react"
import { openLaunchModal, swiftJumpTo } from "./fold-engine"

export function HeroActionButtons() {
  return (
    <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
      <button
        id="hero-start-practicing"
        type="button"
        onClick={openLaunchModal}
        className="ink-btn-gold font-mono text-xs sm:text-sm font-bold tracking-[0.16em] uppercase px-7 py-3.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        Start Practicing →
      </button>
      <a
        id="hero-scroll-unfold"
        href="#s-02"
        onClick={(e) => {
          e.preventDefault()
          swiftJumpTo("s-02")
        }}
        className="ink-btn bg-background text-foreground font-mono text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase px-6 py-3.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        Scroll to Unfold ↓
      </a>
    </div>
  )
}

export function FinalCtaButton() {
  return (
    <button
      id="final-start-practicing"
      type="button"
      onClick={openLaunchModal}
      className="ink-btn-gold font-mono text-xs sm:text-sm font-bold tracking-[0.16em] uppercase px-7 py-3.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
    >
      Start Practicing →
    </button>
  )
}
