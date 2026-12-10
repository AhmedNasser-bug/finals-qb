import React from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import "./landing.css"
import { DashScrollEngine } from "./dash-scroll-engine"
import { LandingHeader } from "./landing-header"
import { WorkspaceCopyAction } from "./workspace-copy-action"
import { FaqAccordion } from "./faq-accordion"
import {
  LANDING_FEATURES,
  PRELOADED_HIGHLIGHTS,
  PRICING_ROWS,
} from "./landing-data"

export function LandingPage() {
  return (
    <div className="fl-landing" data-nav-pinned="false">
      <DashScrollEngine />
      <LandingHeader />

      <main>
        {/* ── 01 · HERO STAGE (OBSIDIAN + PARALLAX SUNBURST + UI MOCKUP) ─── */}
        <section id="hero" className="fl-hero" aria-labelledby="hero-heading">
          <div className="fl-hero-art-layer" aria-hidden="true">
            <img src="/landing/hero-art.webp" alt="" className="fl-hero-art-img" />
          </div>
          <div className="fl-hero-vignette" aria-hidden="true" />

          <div className="fl-container">
            <div className="fl-hero-copy">
              <h1 id="hero-heading" className="fl-hero-h1">
                Rehearse the final.
                <span className="fl-hero-h1-accent">Before it counts.</span>
              </h1>
              <p className="fl-hero-sub" style={{ textWrap: "balance" }}>
                Timed exam simulations, SuperMemo spaced retrieval, and open JSON
                courses. Runs locally in your browser with zero account wall.
              </p>
              <div className="fl-hero-actions">
                <Link
                  id="hero-cta-launch"
                  href="/subjects"
                  className="fl-btn-solid fl-focus-ring"
                >
                  Launch Finalist
                </Link>
                <Link
                  id="hero-cta-sample"
                  href="/?subject=system-programming"
                  className="fl-link-underline fl-focus-ring"
                >
                  <span>Try System Programming (200 Qs)</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="fl-hero-mockup-wrap">
              <div className="fl-hero-mockup-frame">
                <img
                  src="/landing/hero-workspace.webp"
                  alt="Finalist System Programming exam console showing multiple-choice options and a dual-mode CPU transition diagram"
                  className="fl-hero-mockup-img"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── 02 · CAPABILITIES (WARM ARCHIVAL PAPER + 6 PARALLAX PLATES) ── */}
        <section
          id="features"
          className="fl-band-paper"
          aria-labelledby="features-heading"
        >
          <div className="fl-container">
            <div className="fl-band-header">
              <div>
                <h2 id="features-heading" className="fl-h2-editorial">
                  Capabilities
                </h2>
                <p className="fl-band-sub">
                  Built for STEM finals, diagrams, and real time pressure instead of
                  passive note scrolling.
                </p>
              </div>
              <Link
                id="features-explore-guide"
                href="/guide"
                className="fl-link-paper fl-focus-ring"
              >
                <span>Read Protocol Guide</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="fl-features-grid">
              {LANDING_FEATURES.map((feat, idx) => (
                <article key={feat.num} className="fl-feature-item">
                  <div
                    className="fl-feature-art-window"
                    data-parallax-frame=""
                    data-parallax-speed={idx % 2 === 0 ? "52" : "-44"}
                  >
                    <img
                      src={feat.image}
                      alt={feat.alt}
                      loading="lazy"
                      className="fl-feature-art-img"
                    />
                  </div>
                  <div className="fl-feature-meta">
                    <span className="fl-feature-num">{feat.num}</span>
                    <span>{feat.tag}</span>
                  </div>
                  <h3 className="fl-feature-h3">{feat.title}</h3>
                  <p className="fl-feature-desc">{feat.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── 03 · WORKSPACE SURFACES (OBSIDIAN + PARALLAX PAPER UI) ─────── */}
        <section
          id="workspace"
          className="fl-band-obsidian"
          aria-labelledby="workspace-heading"
        >
          <div className="fl-container">
            <div className="fl-workspace-grid">
              <div>
                <p className="fl-workspace-eyebrow">
                  {"//"} LOCAL-FIRST · 9 COURSES · ZERO INSTALL
                </p>
                <h2
                  id="workspace-heading"
                  className="fl-h2-editorial"
                  style={{ marginBottom: "1.75rem" }}
                >
                  Open anywhere.
                </h2>

                <div className="fl-surface-stack">
                  <div className="fl-surface-block">
                    <div className="fl-surface-title-row">
                      <h3 className="fl-surface-h3">Web Workspace</h3>
                      <span className="fl-tag-amber">RECOMMENDED</span>
                    </div>
                    <p className="fl-surface-copy">
                      Jump straight into 693 preloaded questions and 239 flashcards across
                      nine verified courses with instant keyboard controls.
                    </p>
                    <div className="fl-course-links">
                      {PRELOADED_HIGHLIGHTS.map((course) => (
                        <Link
                          key={course.id}
                          id={`workspace-course-${course.id}`}
                          href={`/?subject=${encodeURIComponent(course.id)}`}
                          className="fl-course-chip fl-focus-ring"
                        >
                          {course.label} <span>{course.count}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="fl-surface-block">
                    <div className="fl-surface-title-row">
                      <h3 className="fl-surface-h3">BYO AI Prompt</h3>
                    </div>
                    <p className="fl-surface-copy">
                      Copy the Finalist JSON contract into ChatGPT, Claude, or Gemini to
                      convert any syllabus PDF into a validated mock exam at $0.
                    </p>
                    <WorkspaceCopyAction />
                  </div>

                  <div className="fl-surface-block">
                    <div className="fl-surface-title-row">
                      <h3 className="fl-surface-h3">Cohort Share</h3>
                    </div>
                    <p className="fl-surface-copy" style={{ marginBottom: 0 }}>
                      Package any loaded bank into a single compressed{" "}
                      <span className="fl-mono">#share=</span> link or QR card so your
                      study group starts drilling immediately offline.
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="fl-surfaces-stage"
                data-parallax-frame=""
                data-parallax-speed="-36"
              >
                <img
                  src="/landing/surfaces-workspace.webp"
                  alt="Finalist light-paper subject library and 2D memory retention heatmap interface"
                  loading="lazy"
                  className="fl-surfaces-img"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── 04 · PRICING MATRIX (CLEAN ARCHIVAL PAPER TABLE) ───────────── */}
        <section
          id="pricing"
          className="fl-band-paper fl-pricing-band"
          aria-labelledby="pricing-heading"
        >
          <div className="fl-container">
            <div className="fl-band-header">
              <div>
                <h2 id="pricing-heading" className="fl-h2-editorial">
                  Plan for every exam.
                </h2>
                <p className="fl-band-sub">
                  The core engine is free forever. Upgrade only when you want automated
                  one-click AI course generation.
                </p>
              </div>
            </div>

            <div className="fl-table-scroll">
              <table className="fl-pricing-table">
                <thead>
                  <tr>
                    <th scope="col">Feature</th>
                    <th scope="col">Core</th>
                    <th scope="col">Monthly</th>
                    <th scope="col" className="fl-col-popular">
                      Annual <span className="fl-popular-badge">Popular</span>
                    </th>
                    <th scope="col">Lifetime</th>
                  </tr>
                </thead>
                <tbody>
                  {PRICING_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td>{row.feature}</td>
                      <td>{row.core}</td>
                      <td>{row.monthly}</td>
                      <td className="fl-col-popular">{row.yearly}</td>
                      <td>{row.lifetime}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td />
                    <td>
                      <Link
                        id="pricing-cta-core"
                        href="/subjects"
                        className="fl-tier-btn fl-focus-ring"
                      >
                        Start Free
                      </Link>
                    </td>
                    <td>
                      <Link
                        id="pricing-cta-monthly"
                        href="/pricing"
                        className="fl-tier-btn fl-focus-ring"
                      >
                        Start Monthly
                      </Link>
                    </td>
                    <td className="fl-col-popular">
                      <Link
                        id="pricing-cta-annual"
                        href="/pricing"
                        className="fl-tier-btn is-popular fl-focus-ring"
                      >
                        Start Annual
                      </Link>
                    </td>
                    <td>
                      <Link
                        id="pricing-cta-lifetime"
                        href="/pricing"
                        className="fl-tier-btn fl-focus-ring"
                      >
                        Get Lifetime
                      </Link>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        {/* ── 05 · FAQS & SEAL STRIP (WARM ARCHIVAL PAPER) ───────────────── */}
        <section id="faq" className="fl-band-paper" aria-labelledby="faq-heading">
          <div className="fl-container">
            <div className="fl-band-header">
              <h2 id="faq-heading" className="fl-h2-editorial">
                FAQs
              </h2>
              <Link
                id="faq-view-docs"
                href="/guide"
                className="fl-link-paper fl-focus-ring"
              >
                <span>View Docs</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <FaqAccordion />

            <div className="fl-seal-strip">
              <span>LOCAL-FIRST EXAM ENGINE</span>
              <div className="fl-seals" aria-hidden="true">
                <span className="fl-seal-box">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <rect x="5" y="3" width="14" height="11" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M10 6.8L13.5 8.5L10 10.2" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 14V21M12 18.5H15.5" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </span>
                <span className="fl-seal-box">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M6 3H18M6 21H18M8 3L12 12L16 3M8 21L12 12L16 21" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
                <span className="fl-seal-box">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <rect x="4" y="4" width="6" height="6" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="14" y="4" width="6" height="6" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="4" y="14" width="6" height="6" stroke="currentColor" strokeWidth="1.6" />
                    <rect x="14" y="14" width="6" height="6" fill="currentColor" />
                  </svg>
                </span>
              </div>
              <span>693 QUESTIONS · OPEN JSON</span>
            </div>
          </div>
        </section>
      </main>

      {/* ── 06 · EDITORIAL PARALLAX FOOTER (OBSIDIAN + WATERMARK) ──────── */}
      <footer className="fl-footer-stage">
        <div
          className="fl-footer-art-wrap"
          data-parallax-frame=""
          data-parallax-speed="42"
          aria-hidden="true"
        >
          <img src="/landing/footer-art.webp" alt="" className="fl-footer-art-img" />
        </div>
        <div className="fl-footer-scrim" aria-hidden="true" />

        <div className="fl-container">
          <p className="fl-footer-watermark" aria-hidden="true">
            FINALIST
          </p>

          <div className="fl-footer-content">
            <div className="fl-footer-cols">
              <div>
                <span className="fl-footer-col-kicker">MASTERY PROTOCOL</span>
                <h2 className="fl-footer-col-title">Rehearse under pressure.</h2>
                <Link
                  id="footer-cta-launch"
                  href="/subjects"
                  className="fl-btn-solid fl-focus-ring"
                  style={{ minHeight: "42px", padding: "0 1.35rem" }}
                >
                  Open Workspace
                </Link>
              </div>

              <div>
                <span className="fl-footer-col-kicker">ENGINE</span>
                <h3 className="fl-footer-col-title">Product</h3>
                <ul className="fl-footer-list">
                  <li>
                    <Link href="/subjects">Subjects Library</Link>
                  </li>
                  <li>
                    <Link href="/?subject=system-programming">System Programming</Link>
                  </li>
                  <li>
                    <Link href="/?subject=robotics-engineering">Robotics Engineering</Link>
                  </li>
                  <li>
                    <Link href="/?subject=feasibility-study">Arabic RTL Course</Link>
                  </li>
                </ul>
              </div>

              <div>
                <span className="fl-footer-col-kicker">DOCUMENTATION</span>
                <h3 className="fl-footer-col-title">Resources</h3>
                <ul className="fl-footer-list">
                  <li>
                    <Link href="/guide">Protocol Guide</Link>
                  </li>
                  <li>
                    <Link href="/analytics">Telemetry Lab</Link>
                  </li>
                  <li>
                    <a
                      href="https://github.com/AhmedNasser-bug/finals-qb"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub Repository
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <span className="fl-footer-col-kicker">PLANS</span>
                <h3 className="fl-footer-col-title">Access</h3>
                <ul className="fl-footer-list">
                  <li>
                    <Link href="/subjects">Core Free ($0)</Link>
                  </li>
                  <li>
                    <Link href="/pricing">Finalists AI Pass</Link>
                  </li>
                  <li>
                    <Link href="/landing">Landing</Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="fl-container">
          <div className="fl-footer-bottom">
            <span>FINALIST · MASTERY PROTOCOL</span>
            <span>LOCAL-FIRST · ZERO LOCK-IN</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
