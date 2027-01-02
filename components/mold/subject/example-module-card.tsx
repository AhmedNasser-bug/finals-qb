import { type ExampleManifestEntry } from "@/app/actions"
import { ShareIcon, SpinnerIcon } from "@/components/mold/subject/subject-selector-components"
import { cn } from "@/lib/utils"
import type { SketchCardRadius, SketchCardTilt } from "@/components/mold/common/sketch-card"

export interface ExampleModuleCardProps {
  entry: ExampleManifestEntry
  isLoading: boolean
  onLoad: (entry: ExampleManifestEntry) => void
  onShare: (e: React.MouseEvent, entry: ExampleManifestEntry) => void
  radius?: SketchCardRadius
  tilt?: SketchCardTilt
}

const RADIUS_CLASS: Record<SketchCardRadius, string> = { a: "r-a", b: "r-b", c: "r-c" }
const TILT_CLASS: Record<SketchCardTilt, string> = { none: "", n4: "tilt-n4", p4: "tilt-p4" }

export function ExampleModuleCard({
  entry,
  isLoading,
  onLoad,
  onShare,
  radius = "a",
  tilt = "none",
}: ExampleModuleCardProps) {
  const countSummary =
    entry.flashcardCount > 0
      ? `${entry.questionCount} Qs · ${entry.flashcardCount} cards`
      : `${entry.questionCount} Qs`

  return (
    <div
      className={cn(
        "group sketch-card sketch-card-sm sketch-hover h-full min-w-0 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
        RADIUS_CLASS[radius],
        TILT_CLASS[tilt]
      )}
    >
      <div className="sketch-inner relative flex flex-col h-full min-w-0 overflow-hidden bg-card text-foreground transition-colors group-hover:bg-surface-deep">
        {!isLoading && (
          <button
            type="button"
            onClick={() => onLoad(entry)}
            className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none z-0"
            aria-label={`Open ${entry.name}`}
          />
        )}

        <div className="flex flex-col gap-2.5 p-5 text-left flex-1 relative min-w-0 pointer-events-none">
          <div className="flex items-start justify-between gap-3">
            <p className="font-serif font-bold text-lg text-foreground leading-snug tracking-tight break-words min-w-0 flex-1">
              {entry.name}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                if (!isLoading) onShare(e, entry)
              }}
              disabled={isLoading}
              aria-busy={isLoading}
              className="pointer-events-auto relative z-20 min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-sm border-2 border-border bg-card text-muted-foreground hover:border-frame hover:text-foreground transition-colors disabled:cursor-not-allowed shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              aria-label={`Share ${entry.name}`}
              title={isLoading ? "Loading..." : "Share subject"}
            >
              <ShareIcon aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed line-clamp-2 break-words">
            {entry.description}
          </p>
        </div>

        <div className="border-t-2 border-frame/25 bg-surface-deep/60 px-5 py-3 flex items-center justify-between gap-2 z-20 relative">
          <span className="text-xs font-mono text-muted-foreground tabular-nums truncate min-w-0">
            {countSummary}
          </span>
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 text-xs font-mono font-bold text-status-info shrink-0"
            >
              <SpinnerIcon aria-hidden="true" />
              <span>Opening...</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onLoad(entry)}
              className="border-2 border-frame bg-accent text-accent-foreground hover:bg-foreground hover:text-background rounded-sm min-h-[44px] sm:min-h-[32px] px-3.5 py-1 text-xs font-mono font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              Open →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
