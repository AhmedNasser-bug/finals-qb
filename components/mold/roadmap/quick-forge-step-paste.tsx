"use client"

import React, { useRef } from "react"
import { ClipboardPaste, Upload } from "lucide-react"
import { cn } from "@/lib/utils"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface QuickForgeStep3Props {
  outputText: string
  error: string | null
  onChange: (val: string) => void
  onClipboardPaste: () => void
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBack: () => void
  onSubmit: () => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}

export function QuickForgeStep3({
  outputText,
  error,
  onChange,
  onClipboardPaste,
  onFileUpload,
  onBack,
  onSubmit,
  textareaRef,
}: QuickForgeStep3Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const describedBy = error ? "quick-forge-output-hint quick-forge-error" : "quick-forge-output-hint"

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onClipboardPaste}
          className={cn(
            "ink-btn bg-surface-deep text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
            FOCUS_CLASS
          )}
        >
          <ClipboardPaste className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Paste from Clipboard</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "ink-btn bg-card text-foreground hover:bg-secondary min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-sm font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
            FOCUS_CLASS
          )}
        >
          <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Upload Deck File</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.txt,application/json,text/plain"
          onChange={onFileUpload}
          className="hidden"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="quick-forge-output"
          className="block font-mono text-xs font-bold uppercase tracking-[0.08em] text-foreground"
        >
          Paste AI Reply
        </label>
        <p id="quick-forge-output-hint" className="text-xs font-sans text-muted-foreground leading-relaxed">
          Paste the complete reply from your AI bot — Finalist automatically cleans formatting and builds your roadmap.
        </p>
        <textarea
          ref={textareaRef}
          id="quick-forge-output"
          value={outputText}
          onChange={(e) => onChange(e.target.value)}
          rows={7}
          spellCheck={false}
          aria-describedby={describedBy}
          {...(error ? { "aria-invalid": "true" as const } : {})}
          placeholder="Paste the full reply from your AI assistant here (Ctrl+V / Cmd+V)…"
          className={cn("ink-input w-full p-3 text-xs font-mono resize-y", FOCUS_CLASS)}
        />
      </div>

      {error && (
        <p id="quick-forge-error" role="alert" className="text-xs font-mono text-status-danger break-words">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onBack}
          className={cn(
            "min-h-[44px] sm:min-h-[36px] inline-flex items-center text-xs font-mono underline text-muted-foreground hover:text-foreground cursor-pointer",
            FOCUS_CLASS
          )}
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className={cn(
            "ink-btn-gold min-h-[44px] sm:min-h-[36px] px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer",
            FOCUS_CLASS
          )}
        >
          Build My Roadmap →
        </button>
      </div>
    </div>
  )
}
