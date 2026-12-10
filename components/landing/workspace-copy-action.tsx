"use client"

import React, { useState } from "react"
import { Copy, Check } from "lucide-react"
import { QUICKSTART_AI_PROMPT } from "./landing-data"

export function WorkspaceCopyAction() {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(QUICKSTART_AI_PROMPT)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="fl-cli-bar">
      <code className="fl-cli-code">prompt://finalist-schema-v2 --paste-to-any-llm</code>
      <button
        id="workspace-copy-prompt-btn"
        type="button"
        onClick={handleCopy}
        className="fl-cli-copy fl-focus-ring"
      >
        {copied ? (
          <>
            <Check size={13} aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy size={13} aria-hidden="true" />
            <span>Copy Prompt</span>
          </>
        )}
      </button>
    </div>
  )
}
