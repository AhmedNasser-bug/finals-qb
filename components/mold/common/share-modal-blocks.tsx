import React from "react"
import { cn } from "@/lib/utils"
import type { FullSubjectData } from "@/lib/mold-types"

export type CopyState = "idle" | "copied" | "error"
export type ShortenState = "idle" | "loading" | "done"

export interface LinkTabContentProps {
  encoding: boolean;
  encodeError: string | null;
  shareUrl: string;
  shortUrl: string;
  copyState: CopyState;
  shortCopyState: CopyState;
  shortenState: ShortenState;
  shortenError: string | null;
  sizeKb: string;
  isSizeLarge: boolean;
  onCopy: () => void;
  onShorten: () => void;
  onCopyShortUrl: () => void;
}

export function LinkTabContent({
  encoding,
  encodeError,
  shareUrl,
  shortUrl,
  copyState,
  shortCopyState,
  shortenState,
  shortenError,
  sizeKb,
  isSizeLarge,
  onCopy,
  onShorten,
  onCopyShortUrl,
}: LinkTabContentProps) {
  return (
    <>
      <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
        The entire subject is encoded directly into the URL — no server required.
        Anyone with the link can import it instantly.
      </p>

      {encoding && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 text-xs font-mono font-bold text-foreground"
        >
          <SpinnerIcon aria-hidden="true" />
          <span>Compressing subject data...</span>
        </div>
      )}

      {encodeError && (
        <p
          role="status"
          aria-live="polite"
          className="ink-frame-sm bg-card border-l-4 border-l-status-danger text-status-danger px-3 py-2.5 text-xs font-mono font-bold rounded-sm flex items-start gap-2 break-words"
        >
          <span aria-hidden="true">!</span>
          <span className="min-w-0 flex-1">{encodeError}</span>
        </p>
      )}

      {!encoding && !encodeError && (
        <>
          {/* URL display */}
          <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Share URL"
              className="flex-1 min-w-0 ink-input px-3 py-2 text-xs font-mono text-foreground truncate rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              onFocus={(e) => e.target.select()}
            />
            <button
              type="button"
              onClick={onCopy}
              aria-label={
                copyState === "copied"
                  ? "Share link copied"
                  : copyState === "error"
                  ? "Failed to copy share link"
                  : "Copy share link"
              }
              className={cn(
                "shrink-0 px-3.5 py-2 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                copyState === "copied"
                  ? "ink-btn bg-status-success text-status-success-foreground"
                  : copyState === "error"
                  ? "ink-btn bg-status-danger text-status-danger-foreground"
                  : "ink-btn-primary"
              )}
            >
              <span aria-live="polite">
                {copyState === "copied" ? "✓ Copied!" : copyState === "error" ? "✕ Failed" : "Copy"}
              </span>
            </button>
          </div>

          {/* Shorten button + short URL */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onShorten}
              disabled={shortenState === "loading"}
              aria-busy={shortenState === "loading"}
              title={shortenState === "loading" ? "Currently shortening link..." : undefined}
              className={cn(
                "w-full py-2.5 px-4 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                shortenState === "loading"
                  ? "border-2 border-frame bg-muted text-muted-foreground cursor-wait"
                  : shortenState === "done"
                  ? "ink-btn bg-status-success text-status-success-foreground"
                  : "ink-btn bg-card text-foreground hover:bg-secondary"
              )}
            >
              {shortenState === "loading" && <SpinnerIcon aria-hidden="true" />}
              <span aria-live="polite">
                {shortenState === "loading"
                  ? "Shortening..."
                  : shortenState === "done"
                  ? "✓ Shortened!"
                  : "Shorten Link"}
              </span>
            </button>
            {shortUrl && (
              <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
                <input
                  type="text"
                  readOnly
                  value={shortUrl}
                  aria-label="Short URL"
                  className="flex-1 min-w-0 ink-input border-status-success px-3 py-2 text-xs font-mono text-status-success font-bold truncate rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  onFocus={(e) => e.target.select()}
                />
                <button
                  type="button"
                  onClick={onCopyShortUrl}
                  aria-label={
                    shortCopyState === "copied"
                      ? "Shortened link copied"
                      : shortCopyState === "error"
                      ? "Failed to copy shortened link"
                      : "Copy shortened link"
                  }
                  className={cn(
                    "ink-btn shrink-0 px-3.5 py-2 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    shortCopyState === "error"
                      ? "bg-status-danger text-status-danger-foreground"
                      : "bg-status-success text-status-success-foreground"
                  )}
                >
                  <span aria-live="polite">
                    {shortCopyState === "copied" ? "✓ Copied!" : shortCopyState === "error" ? "✕ Failed" : "Copy"}
                  </span>
                </button>
              </div>
            )}
            {shortenError && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-sm border-2 border-frame border-l-4 border-l-status-warning bg-card px-3 py-2 text-xs font-sans text-foreground break-words"
              >
                <span className="shrink-0 text-status-warning">
                  <WarnIcon aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 leading-relaxed">{shortenError}</span>
              </div>
            )}
          </div>

          {/* Size indicator */}
          <div
            role={isSizeLarge ? "status" : undefined}
            aria-live={isSizeLarge ? "polite" : undefined}
            className={cn(
              "flex items-start gap-2.5 rounded-sm px-3 py-2.5 text-xs font-mono border-2",
              isSizeLarge
                ? "border-frame border-l-4 border-l-status-warning bg-card text-foreground"
                : "border-border bg-surface-deep text-muted-foreground"
            )}
          >
            <span className={cn("shrink-0", isSizeLarge ? "text-status-warning" : "text-status-info")}>
              {isSizeLarge ? <WarnIcon aria-hidden="true" /> : <InfoIcon aria-hidden="true" />}
            </span>
            <span className="min-w-0 flex-1 leading-relaxed">
              {isSizeLarge && (
                <span className="font-bold text-status-warning uppercase">Warning — </span>
              )}
              Compressed size:{" "}
              <span className="font-bold text-foreground tabular-nums">{sizeKb} KB</span>
              {isSizeLarge && (
                <span className="block mt-1 font-sans text-xs text-foreground leading-relaxed">
                  Large subjects may not open correctly in some messaging apps.
                  Use the file download instead for reliable sharing.
                </span>
              )}
            </span>
          </div>
        </>
      )}
    </>
  )
}

interface FileTabContentProps {
  subject: FullSubjectData;
  onDownload: () => void;
}

export function FileTabContent({ subject, onDownload }: FileTabContentProps) {
  return (
    <>
      <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
        Download the subject as a raw <span className="font-mono font-bold text-foreground">.json</span> file.
        The recipient can import it directly into Finalist using the subject importer.
      </p>

      <div className="ink-frame-sm bg-surface-deep p-4 rounded-sm flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-[0.08em] text-muted-foreground">Filename</span>
          <span className="text-xs font-mono font-bold text-foreground break-all">{subject.id}.json</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-[0.08em] text-muted-foreground">Questions</span>
          <span className="text-xs font-mono font-bold text-foreground tabular-nums">{subject.questions.length}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-[0.08em] text-muted-foreground">Flashcards</span>
          <span className="text-xs font-mono font-bold text-foreground tabular-nums">{subject.flashcards?.length ?? 0}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onDownload}
        title="Download subject JSON file"
        className="ink-btn-primary w-full py-2.5 px-4 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.14em] break-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        Download {subject.id}.json
      </button>
    </>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

interface IconProps {
  "aria-hidden"?: boolean | "true" | "false"
}

export function CloseIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-3.5 h-3.5 shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

export function SpinnerIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-3.5 h-3.5 animate-spin shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  )
}

export function InfoIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-4 h-4 shrink-0 mt-0.5"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  )
}

export function WarnIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-4 h-4 shrink-0 mt-0.5"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  )
}
