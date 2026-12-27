"use client"

import { useEffect } from "react"
import { AlertTriangle, RefreshCw, Home } from "lucide-react"
import Link from "next/link"

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[MOLD] Runtime Exception:", error)
  }, [error])

  return (
    <div className="tex-surface flex min-h-screen flex-col items-center justify-center p-4 text-foreground sm:p-6">
      <div
        className="ink-frame w-full max-w-lg space-y-6 rounded-sm border-status-danger bg-card p-6 text-center sm:p-8"
        role="alert"
      >
        <div className="inline-flex rounded-sm border-2 border-status-danger bg-status-danger/10 p-3 text-status-danger shadow-ink-sm">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="space-y-3">
          <p className="ink-stamp inline-block border-status-danger bg-status-danger px-2.5 py-0.5 text-[10px] text-status-danger-foreground">
            RUNTIME EXCEPTION // PROTOCOL INTERRUPT
          </p>
          <h1 className="font-serif text-xl font-black leading-tight text-foreground sm:text-2xl md:text-3xl">
            SYSTEM ANOMALY DETECTED
          </h1>
          <p className="font-sans text-sm leading-relaxed text-muted-foreground">
            An unexpected error interrupted the execution environment.
          </p>
        </div>
        {error.message && (
          <div className="overflow-hidden rounded-sm border-2 border-frame/40 bg-surface-deep p-3.5 text-left">
            <p className="break-all font-mono text-xs text-foreground">
              {error.message}
            </p>
            {error.digest && (
              <p className="mt-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                DIGEST: {error.digest}
              </p>
            )}
          </div>
        )}
        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="ink-btn-primary focus-ring inline-flex w-full items-center justify-center gap-2 rounded-sm px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] sm:w-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            RETRY EXECUTION
          </button>
          <Link
            href="/"
            className="ink-btn focus-ring inline-flex w-full items-center justify-center gap-2 rounded-sm bg-card px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground hover:bg-secondary sm:w-auto"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            SYSTEM ROOT
          </Link>
        </div>
      </div>
    </div>
  )
}
