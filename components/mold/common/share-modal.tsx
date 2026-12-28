"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { cn } from "@/lib/utils"
import { shortenUrl } from "@/lib/url-shortener"
import {
  encodeSubject,
  buildShareUrl,
  downloadSubjectJson,
  SHARE_SIZE_WARN_BYTES,
} from "@/lib/subject-sharing"
import type { FullSubjectData } from "@/lib/mold-types"
import {
  LinkTabContent,
  FileTabContent,
  CloseIcon,
  type CopyState,
  type ShortenState,
} from "@/components/mold/common/share-modal-blocks"
import { InkShareTilesIllustration } from "@/components/mold/common/ink-illustrations"

interface ShareModalProps {
  subject: FullSubjectData
  onClose: () => void
}

type Tab = "link" | "file"

export function ShareModal({ subject, onClose }: ShareModalProps) {
  const [tab, setTab]             = useState<Tab>("link")
  const [shareUrl, setShareUrl]   = useState<string>("")
  const [shortUrl, setShortUrl]   = useState<string>("")
  const [sizeBytes, setSizeBytes] = useState<number>(0)
  const [encoding, setEncoding]   = useState<boolean>(true)
  const [encodeError, setEncodeError] = useState<string | null>(null)
  const [copyState, setCopyState] = useState<CopyState>("idle")
  const [shortCopyState, setShortCopyState] = useState<CopyState>("idle")
  const [shortenState, setShortenState] = useState<ShortenState>("idle")
  const [shortenError, setShortenError] = useState<string | null>(null)

  const overlayRef = useRef<HTMLDivElement>(null)
  const backdropMouseDownRef = useRef(false)
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({
    link: null,
    file: null,
  })
  // Trap focus inside overlay
  useEffect(() => {
    const el = overlayRef.current
    if (el) el.focus()

    function handleTab(e: KeyboardEvent) {
      if (e.key !== "Tab" || !el) return

      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.tabIndex >= 0)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === el ||
          !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleTab)
    return () => document.removeEventListener("keydown", handleTab)
  }, [])

  // ── Encode on mount ──────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    setEncoding(true)
    setEncodeError(null)

    encodeSubject(subject).then((result) => {
      if (cancelled) return
      setEncoding(false)
      if ("error" in result) {
        setEncodeError(result.error)
      } else {
        setSizeBytes(result.bytes)
        setShareUrl(buildShareUrl(result.encoded))
      }
    })

    return () => { cancelled = true }
  }, [subject])

  // ── Capture-phase Escape to close without racing parent listeners ────────
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", onKey, { capture: true })
    return () => window.removeEventListener("keydown", onKey, { capture: true })
  }, [onClose])

  const handleCopy = useCallback(async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopyState("copied")
      setTimeout(() => setCopyState("idle"), 2500)
    } catch {
      setCopyState("error")
      setTimeout(() => setCopyState("idle"), 2500)
    }
  }, [shareUrl])

  // ── Shorten URL ─────────────────────────────────────────────────────────
  const handleShorten = useCallback(async () => {
    if (!shareUrl || shortenState !== "idle") return
    setShortenState("loading")
    setShortenError(null)

    const result = await shortenUrl(shareUrl)
    if ("error" in result) {
      setShortenError(
        result.error
          ? `Could not shorten link (${result.error}) — copy the full link above or use Download File instead.`
          : "Link shortening is temporarily unavailable — copy the full link above or use Download File instead."
      )
      setShortenState("idle")
    } else {
      setShortUrl(result.shortUrl)
      setShortenState("done")
      setTimeout(() => setShortenState("idle"), 2500)
    }
  }, [shareUrl, shortenState])

  const selectTab = useCallback((nextTab: Tab, focus = false) => {
    setTab(nextTab)
    if (focus) {
      tabRefs.current[nextTab]?.focus()
    }
  }, [])

  const handleTabListKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault()
        selectTab(tab === "link" ? "file" : "link", true)
      } else if (e.key === "Home") {
        e.preventDefault()
        selectTab("link", true)
      } else if (e.key === "End") {
        e.preventDefault()
        selectTab("file", true)
      }
    },
    [tab, selectTab]
  )

  const sizeKb       = (sizeBytes / 1024).toFixed(1)
  const isSizeLarge  = sizeBytes > SHARE_SIZE_WARN_BYTES

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto p-4 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && backdropMouseDownRef.current) onClose()
        backdropMouseDownRef.current = false
      }}
    >
      <div className="my-auto mx-auto w-full max-w-lg ink-frame tex-surface rounded-sm flex flex-col animate-ink-snap">

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <InkShareTilesIllustration className="w-11 h-11 shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm mb-2">
                {"// SHARE"}
              </span>
              <h2 id="share-modal-title" className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight">
                Share Subject
              </h2>
              <p className="text-xs text-muted-foreground font-mono mt-1 break-words">{subject.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            title="Close share modal (Esc)"
            className="ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm shrink-0 inline-flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <CloseIcon aria-hidden="true" />
            <span>ESC</span>
          </button>
        </div>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Share method"
          onKeyDown={handleTabListKeyDown}
          className="flex border-b-2 border-frame bg-surface-deep shrink-0"
        >
          {(["link", "file"] as Tab[]).map((t) => {
            const isActive = tab === t
            return (
              <button
                ref={(node) => {
                  tabRefs.current[t] = node
                }}
                type="button"
                id={`share-tab-${t}`}
                role="tab"
                aria-selected={isActive}
                aria-controls={`share-panel-${t}`}
                tabIndex={isActive ? 0 : -1}
                key={t}
                onClick={() => selectTab(t)}
                className={cn(
                  "flex-1 py-3 px-3 text-xs font-mono font-bold tracking-[0.14em] uppercase transition-colors border-r-2 last:border-r-0 border-frame focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground hover:bg-secondary"
                )}
              >
                {t === "link" ? "Share Link" : "Download File"}
              </button>
            )
          })}
        </div>

        {/* Tab content */}
        <div
          id={`share-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`share-tab-${tab}`}
          className="p-5 flex flex-col gap-4"
        >

          {tab === "link" && (
            <LinkTabContent
              encoding={encoding}
              encodeError={encodeError}
              shareUrl={shareUrl}
              shortUrl={shortUrl}
              copyState={copyState}
              shortCopyState={shortCopyState}
              shortenState={shortenState}
              shortenError={shortenError}
              sizeKb={sizeKb}
              isSizeLarge={isSizeLarge}
              onCopy={handleCopy}
              onShorten={handleShorten}
              onCopyShortUrl={async () => {
                try {
                  await navigator.clipboard.writeText(shortUrl)
                  setShortCopyState("copied")
                  setTimeout(() => setShortCopyState("idle"), 2500)
                } catch {
                  setShortCopyState("error")
                  setTimeout(() => setShortCopyState("idle"), 2500)
                }
              }}
            />
          )}

          {tab === "file" && (
            <FileTabContent
              subject={subject}
              onDownload={() => downloadSubjectJson(subject)}
            />
          )}
        </div>
      </div>
    </div>
  )
}
