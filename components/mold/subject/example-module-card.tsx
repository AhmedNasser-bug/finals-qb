import { type ExampleManifestEntry } from "@/app/actions"
import { ShareIcon, SpinnerIcon, StatPill } from "@/components/mold/subject/subject-selector-components"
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
  return (
    <div
      className={cn(
        "group sketch-card sketch-card-sm sketch-hover h-full min-w-0 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
        RADIUS_CLASS[radius],
        TILT_CLASS[tilt]
      )}
    >
      <div className="sketch-inner relative flex flex-col h-full min-w-0 overflow-hidden bg-card text-foreground transition-colors group-hover:bg-surface-deep">
        {/* Invisible main button overlay covering the whole card (beneath z-20 interactive controls) */}
        {!isLoading && (
          <button
            type="button"
            onClick={() => onLoad(entry)}
            className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none z-0"
            aria-label={`Load module ${entry.name}`}
          />
        )}

        {/* Main card body layout */}
        <div className="flex flex-col gap-4 p-5 text-left flex-1 relative min-w-0 pointer-events-none">
          <div className="flex items-start justify-between gap-3">
            <p className="font-serif font-black text-lg sm:text-xl text-foreground leading-snug tracking-tight break-words min-w-0 flex-1">
              {entry.name}
            </p>
            <div className="flex items-center gap-1.5 shrink-0 z-20 relative pointer-events-auto">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!isLoading) onShare(e, entry)
                }}
                disabled={isLoading}
                aria-busy={isLoading}
                className="w-8 h-8 flex items-center justify-center rounded-sm border-2 border-frame bg-card text-foreground hover:bg-primary hover:text-primary-foreground transition-colors disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                aria-label={`Share ${entry.name}`}
                title={isLoading ? "Loading module..." : "Share subject"}
              >
                <ShareIcon aria-hidden="true" />
              </button>
              <span className="ink-stamp inline-block bg-primary text-primary-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
                EXAMPLE
              </span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed line-clamp-2 break-words">
            {entry.description}
          </p>
          <div className="flex flex-wrap gap-2 mt-auto pt-1">
            <StatPill label="Q" value={entry.questionCount} />
            <StatPill label="FC" value={entry.flashcardCount} />
            <StatPill label="Cat" value={entry.categoryCount} />
            {entry.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center text-[10px] font-mono font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-sm border-2 border-border bg-card text-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t-2 border-frame bg-surface-deep px-5 py-3 flex flex-wrap items-center justify-between gap-2 z-20 relative">
          <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[160px] min-w-0">
            {entry.id}
          </span>
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-status-info"
            >
              <SpinnerIcon aria-hidden="true" />
              <span>LOADING...</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onLoad(entry)}
              className="border-2 border-frame bg-primary text-primary-foreground hover:bg-foreground hover:text-background rounded-sm px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              LOAD_MODULE →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
