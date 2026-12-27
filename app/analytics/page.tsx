import type { Metadata } from "next"
import { Suspense } from "react"
import { AnalyticsDashboard } from "@/components/mold/analytics/analytics-dashboard"

export const metadata: Metadata = {
  title: "SYSTEM OBSERVABILITY & TELEMETRY LAB // FINALIST MOLD V2",
  description: "Collective real-user monitoring (RUM), Microsoft Clarity behavioral friction telemetry, and Google Lighthouse Core Web Vitals assessment dashboard.",
}

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen tex-surface text-foreground flex items-center justify-center p-8">
          <div
            role="status"
            aria-live="polite"
            className="ink-frame-sm bg-card px-6 py-4 flex flex-col items-center gap-3 font-mono text-xs rounded-sm"
          >
            <div
              className="w-7 h-7 border-2 border-frame border-t-primary motion-safe:animate-spin rounded-full"
              aria-hidden="true"
            />
            <span className="text-foreground tracking-[0.18em] uppercase font-bold">
              INITIALIZING TELEMETRY LAB...
            </span>
          </div>
        </div>
      }
    >
      <AnalyticsDashboard />
    </Suspense>
  )
}
