import Link from "next/link"
import { Terminal, Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="tex-surface flex min-h-screen flex-col items-center justify-center p-4 text-foreground sm:p-6">
      <div className="ink-frame w-full max-w-lg space-y-6 rounded-sm bg-card p-6 text-center sm:p-8">
        <div className="inline-flex rounded-sm border-2 border-frame bg-primary p-3 text-primary-foreground shadow-ink-sm">
          <Terminal className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="space-y-3">
          <p className="ink-stamp inline-block bg-foreground px-2.5 py-0.5 text-[10px] text-background">
            ERROR 404 // NULL_POINTER
          </p>
          <h1 className="font-serif text-2xl font-black leading-tight text-foreground sm:text-3xl">
            SECTOR NOT FOUND
          </h1>
          <p className="font-sans text-sm leading-relaxed text-muted-foreground">
            The requested protocol address or resource coordinates do not exist in the active matrix.
          </p>
        </div>
        <div className="rounded-sm border-2 border-frame/40 bg-surface-deep p-3.5 text-left">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-foreground">
            <span className="font-bold text-status-danger">ERR:</span>
            <span className="break-all font-bold">RESOURCE_NOT_RESOLVED</span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            Status: 404 (Not Found) // Origin: AppRouter
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <Link
            href="/"
            className="ink-btn-primary focus-ring inline-flex w-full items-center justify-center gap-2 rounded-sm px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] sm:w-auto"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            RETURN TO ROOT
          </Link>
        </div>
      </div>
    </div>
  )
}
