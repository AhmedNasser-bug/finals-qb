"use client"

import React from "react"
import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { GUIDE_FOCUS_CLASS, SectionHeader, type SectionProps } from "./shared"

const REPO_LINKS = [
  {
    label: "GitHub Repository",
    href: "https://github.com/AhmedNasser-bug/finals-qb",
    sub: "github.com/AhmedNasser-bug/finals-qb",
    desc: "Full source code, Next.js 16 architecture, test suite, and open issue tracker.",
  },
  {
    label: "Report an Issue / Feature Request",
    href: "https://github.com/AhmedNasser-bug/finals-qb/issues",
    sub: "github.com/AhmedNasser-bug/finals-qb/issues",
    desc: "Found a bug or have a suggestion? Open an issue on GitHub.",
  },
  {
    label: "Contributor & Subject Authoring Guidelines",
    href: "https://github.com/AhmedNasser-bug/finals-qb/blob/main/CONTRIBUTORS.md",
    sub: "CONTRIBUTORS.md",
    desc: "Learn how to author and submit custom academic subjects to the community repository.",
  },
] as const

export function ProjectLinksSection({ register }: SectionProps) {
  return (
    <section
      id="project-links"
      ref={register("project-links")}
      aria-labelledby="h-links"
      className="scroll-mt-32 md:scroll-mt-24"
    >
      <SectionHeader num="13" title="OPEN DATA CONTRACT & REPO" />
      <h2
        id="h-links"
        className="font-serif text-xl sm:text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight tracking-tight break-words"
      >
        Open Source &amp; Community Ecosystem
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl mb-6 font-sans">
        FINALIST is built with open data formats, strict TypeScript contracts, and zero lock-in.
      </p>

      <div className="space-y-4 mb-10">
        {REPO_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "ink-frame-sm bg-card hover:bg-secondary rounded-sm p-5 min-h-[44px] flex items-start justify-between gap-4 transition-colors group min-w-0",
              GUIDE_FOCUS_CLASS
            )}
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-bold text-foreground group-hover:underline tracking-wide uppercase mb-1 break-words">
                {link.label}
              </p>
              <p className="font-mono text-[10px] text-status-info tracking-wider mb-1.5 break-all">
                {link.sub}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                {link.desc}
              </p>
            </div>
            <ExternalLink
              className="w-4 h-4 text-muted-foreground group-hover:text-foreground shrink-0 mt-1 transition-colors"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>

      <div className="pt-8 border-t-2 border-frame/25 text-center font-mono text-[10px] text-muted-foreground tracking-[0.18em] uppercase break-words">
        FINALIST · LOCAL-FIRST LEARNING CONSOLE · OPTIONAL ZERO-PII STUDY LAB
      </div>
    </section>
  )
}
