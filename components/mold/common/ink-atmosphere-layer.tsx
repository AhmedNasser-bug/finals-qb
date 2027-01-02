'use client'

import React from 'react'

/**
 * Shared SVG displacement filter bank for two-tier hand-inked wobble borders & marks.
 * The viewport dust/scratch canvas overlay was removed to keep reading surfaces clean.
 */
export function InkAtmosphereLayer() {
  return (
    <svg
      width="1"
      height="1"
      viewBox="0 0 1 1"
      className="fixed top-0 left-0 w-px h-px opacity-[0.001] pointer-events-none overflow-hidden ink-filter-bank"
      aria-hidden="true"
    >
      <defs>
        {/* Tier 1: .ink-boil (scale 2.2-3.1) */}
        <filter id="ink-boil-0" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.026"
            numOctaves="2"
            seed="3"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="2.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ink-boil-1" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.026"
            numOctaves="2"
            seed="19"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="3.1"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ink-boil-2" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.026"
            numOctaves="2"
            seed="47"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="2.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Tier 2: .ink-boil-twitch (scale 3.9-5.4) */}
        <filter id="ink-twitch-0" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.042"
            numOctaves="3"
            seed="7"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="4.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ink-twitch-1" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.042"
            numOctaves="3"
            seed="31"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="5.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ink-twitch-2" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.042"
            numOctaves="3"
            seed="83"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="3.9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Card-border edge boil (strictly for ::after border overlays, never text) */}
        <filter id="ink-edge-0" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.036"
            numOctaves="2"
            seed="11"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="2.6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ink-edge-1" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.036"
            numOctaves="2"
            seed="37"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="3.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ink-edge-2" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.036"
            numOctaves="2"
            seed="73"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="2.3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}
