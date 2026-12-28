import { cn } from "@/lib/utils"
import { toSubjectData } from "@/lib/subject-persistence"
import type { FullSubjectData } from "@/lib/mold-types"
import { ShareIcon, StatPill } from "@/components/mold/subject/subject-selector-components"
import type { SketchCardRadius, SketchCardTilt } from "@/components/mold/common/sketch-card"

export interface UserSubjectCardProps {
  full: FullSubjectData
  isConfirming: boolean
  categoryCount: number
  onSelect: (full: FullSubjectData) => void
  onShare: (full: FullSubjectData) => void
  onDeleteConfirm: (id: string) => void
  onDeleteCancel: () => void
  onRemoveClick: (id: string) => void
  radius?: SketchCardRadius
  tilt?: SketchCardTilt
}

const RADIUS_CLASS: Record<SketchCardRadius, string> = { a: "r-a", b: "r-b", c: "r-c" }
const TILT_CLASS: Record<SketchCardTilt, string> = { none: "", n4: "tilt-n4", p4: "tilt-p4" }

export function UserSubjectCard({
  full,
  isConfirming,
  categoryCount,
  onSelect,
  onShare,
  onDeleteConfirm,
  onDeleteCancel,
  onRemoveClick,
  radius = "a",
  tilt = "none",
}: UserSubjectCardProps) {
  const data = toSubjectData(full)
  return (
    <div
      className={cn(
        "group sketch-card sketch-card-sm sketch-hover h-full min-w-0 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
        RADIUS_CLASS[radius],
        !isConfirming && TILT_CLASS[tilt]
      )}
    >
      <div
        className={cn(
          "sketch-inner relative flex flex-col h-full min-w-0 overflow-hidden bg-card text-foreground transition-colors group-hover:bg-surface-deep",
          isConfirming && "ring-2 ring-inset ring-status-danger"
        )}
      >
        {/* Invisible main button overlay covering the whole card (beneath z-20 interactive controls) */}
        {!isConfirming && (
          <button
            type="button"
            onClick={() => onSelect(full)}
            className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none z-0"
            aria-label={`Select subject ${full.name}`}
          />
        )}

        {/* Main card body layout */}
        <div className="flex flex-col gap-4 p-5 text-left flex-1 relative min-w-0 pointer-events-none">
          <div className="flex items-start justify-between gap-3">
            <p className="font-serif font-black text-lg sm:text-xl text-foreground leading-snug tracking-tight break-words min-w-0 flex-1">
              {full.name}
            </p>
            <div className="flex items-center gap-1.5 shrink-0 z-20 relative pointer-events-auto">
              {!isConfirming && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onShare(full)
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-sm border-2 border-frame bg-card text-foreground hover:bg-primary hover:text-primary-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  aria-label={`Share ${full.name}`}
                  title="Share subject"
                >
                  <ShareIcon aria-hidden="true" />
                </button>
              )}
              <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
                v{full.config.version ?? "1.0"}
              </span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed line-clamp-2 break-words">
            {full.config.description}
          </p>
          <div className="flex flex-wrap gap-2 mt-auto pt-1">
            <StatPill label="Q" value={data.totalQuestions} />
            <StatPill label="FC" value={full.flashcards?.length ?? 0} />
            <StatPill label="Cat" value={categoryCount} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-frame bg-surface-deep px-5 py-3 z-20 relative">
          <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[160px] min-w-0">
            {full.id}
          </span>
          {isConfirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.1em] text-status-danger inline-flex items-center gap-1">
                <span aria-hidden="true">!</span>
                <span>Delete?</span>
              </span>
              <button
                type="button"
                onClick={() => onDeleteConfirm(full.id)}
                aria-label={`Confirm deletion of ${full.name}`}
                className="border-2 border-status-danger bg-status-danger text-status-danger-foreground hover:bg-foreground hover:border-frame hover:text-background rounded-sm px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={onDeleteCancel}
                aria-label={`Cancel deletion of ${full.name}`}
                className="border-2 border-frame bg-card text-foreground hover:bg-secondary rounded-sm px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onRemoveClick(full.id)
              }}
              className="border-2 border-frame bg-card text-foreground hover:border-status-danger hover:bg-status-danger hover:text-status-danger-foreground rounded-sm px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              aria-label={`Remove ${full.name}`}
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
