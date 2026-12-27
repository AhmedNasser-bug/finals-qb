import type { Metadata } from "next"
import { Suspense } from "react"
import { GuidePageContent } from "@/components/mold/guide/guide-page-content"

export const metadata: Metadata = {
  title: "USER USAGE GUIDE // FINALIST MOLD V2",
  description: "Operational usage manual, cognitive science foundations, game mode rules, SuperMemo SM-2 algorithms, and AI import wizard guide for the Finalist MOLD V2 cognitive engine.",
}

export default function GuidePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen tex-surface text-foreground flex items-center justify-center p-8">
        <div
          role="status"
          aria-live="polite"
          className="ink-frame-sm bg-card px-6 py-4 flex flex-col items-center gap-3 font-mono text-xs rounded-sm"
        >
          <div
            className="w-7 h-7 border-2 border-frame border-t-primary animate-spin rounded-full"
            aria-hidden="true"
          />
          <span className="text-foreground tracking-[0.18em] uppercase font-bold">
            LOADING PROTOCOL GUIDE...
          </span>
        </div>
      </div>
    }>
      <GuidePageContent />
    </Suspense>
  )
}
