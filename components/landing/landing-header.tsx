"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { dashScrollToTarget } from "./dash-scroll-engine"

const NAV_LINKS = [
  { id: "features", label: "Capabilities" },
  { id: "workspace", label: "Workspace" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQs" },
]

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  function handleDashClick(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault()
    setMenuOpen(false)
    dashScrollToTarget(id)
  }

  return (
    <header className="fl-header">
      <div className="fl-container fl-header-inner">
        <a
          id="landing-brand-home"
          href="#hero"
          onClick={(e) => handleDashClick(e, "hero")}
          className="fl-brand fl-focus-ring"
        >
          <span className="fl-brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect x="5" y="3" width="14" height="11" stroke="currentColor" strokeWidth="1.9" />
              <path
                d="M10 6.8L13.5 8.5L10 10.2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="square"
              />
              <path d="M12 14V21M12 18.5H15.5" stroke="currentColor" strokeWidth="1.9" />
            </svg>
          </span>
          <span className="fl-brand-title">FINALIST</span>
        </a>

        <nav className="fl-nav-desktop" aria-label="Landing page sections">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleDashClick(e, item.id)}
              className="fl-nav-link fl-focus-ring"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="fl-header-actions">
          <Link id="landing-nav-guide" href="/guide" className="fl-nav-guide fl-focus-ring">
            Guide
          </Link>
          <Link id="landing-nav-start" href="/subjects" className="fl-btn-header fl-focus-ring">
            Launch Finalist
          </Link>
          <button
            id="landing-mobile-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="fl-mobile-toggle fl-focus-ring"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="landing-mobile-drawer" className="fl-mobile-drawer">
          <nav className="fl-mobile-drawer-nav" aria-label="Mobile navigation">
            {NAV_LINKS.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleDashClick(e, item.id)}
                className="fl-mobile-drawer-link fl-focus-ring"
              >
                <span>{item.label}</span>
                <span className="fl-mono">0{idx + 1}</span>
              </a>
            ))}
            <Link
              href="/guide"
              onClick={() => setMenuOpen(false)}
              className="fl-mobile-drawer-link fl-focus-ring"
            >
              <span>Protocol Guide</span>
              <span className="fl-mono">/guide</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
