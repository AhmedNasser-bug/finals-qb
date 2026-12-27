// GameErrorBoundary — catches errors thrown inside GameEngineProvider
// and renders a recoverable error screen instead of a blank crash.
"use client"

import { Component, type ReactNode, type ErrorInfo } from "react"
import { AlertTriangle } from "lucide-react"
import { logger } from "@/lib/logger"

interface Props {
  onReturnHome: () => void
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class GameErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, message: "" }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Surface to Sentry or equivalent in production
    logger.error("[MOLD] GameErrorBoundary caught:", error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen tex-surface flex flex-col items-center justify-center gap-6 p-6 sm:p-8">
        <div
          className="ink-frame bg-card text-foreground border-t-4 border-t-status-danger rounded-sm p-6 sm:p-8 max-w-md w-full text-center space-y-4"
          role="alert"
        >
          <span className="ink-stamp inline-flex items-center gap-1.5 bg-status-danger text-status-danger-foreground px-2.5 py-1 text-[10px]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>SYSTEM FAULT</span>
          </span>
          <h2 className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight">
            The game engine encountered an unrecoverable error.
          </h2>
          {this.state.message && (
            <p className="border-2 border-frame/30 bg-surface-deep rounded-sm px-3 py-2 text-xs font-mono text-foreground break-all">
              {this.state.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.props.onReturnHome}
            aria-label="Return to Home"
            title="Return to Home"
            className="ink-btn-primary mt-2 px-5 py-2.5 text-xs font-mono font-bold tracking-[0.14em] uppercase rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground cursor-pointer"
          >
            RETURN TO HOME
          </button>
        </div>
      </div>
    )
  }
}
