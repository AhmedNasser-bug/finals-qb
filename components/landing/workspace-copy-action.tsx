"use client"

import React, { useState } from "react"
import { QUICKSTART_AI_PROMPT } from "./landing-data"

export function WorkspaceCopyAction() {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    let ok = false
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(QUICKSTART_AI_PROMPT)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea")
        ta.value = QUICKSTART_AI_PROMPT
        ta.setAttribute("readonly", "")
        ta.style.position = "fixed"
        ta.style.opacity = "0"
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand("copy")
        document.body.removeChild(ta)
      } catch {
        ok = false
      }
    }
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="ink-frame bg-background p-5 sm:p-6 space-y-4 min-w-0 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-frame pb-3">
        <span className="font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-foreground">
          FINALIST JSON PROMPT · $0
        </span>
        <button
          id="copy-ai-prompt-btn"
          type="button"
          onClick={handleCopy}
          className="ink-btn-gold font-mono text-[11px] font-bold tracking-[0.12em] uppercase px-3.5 py-1.5 rounded-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          {copied ? "COPIED ✓" : "COPY PROMPT"}
        </button>
      </div>
      <pre className="font-mono text-xs leading-relaxed text-foreground whitespace-pre-wrap break-words max-w-full overflow-x-auto m-0">
        {QUICKSTART_AI_PROMPT}
      </pre>
    </div>
  )
}
