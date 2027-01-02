import { cn } from "@/lib/utils"
import { toSubjectData } from "@/lib/subject-persistence"
import type { FullSubjectData } from "@/lib/mold-types"
import { ShareIcon } from "@/components/mold/subject/subject-selector-components"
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
  onSelect,
  onShare,
  onDeleteConfirm,
  onDeleteCancel,
  onRemoveClick,
  radius = "a",
  tilt = "none",
}: UserSubjectCardProps) {
  const data = toSubjectData(full)
  const flashcardCount = full.flashcards?.length ?? 0
  const countSummary =
    flashcardCount > 0
      ? `${data.totalQuestions} Qs · ${flashcardCount} cards`
      : `${data.totalQuestions} Qs`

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
        {!isConfirming && (
          <button
            type="button"
            onClick={() => onSelect(full)}
            className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none z-0"
            aria-label={`Open ${full.name}`}
          />
        )}

        <div className="flex flex-col gap-2.5 p-5 text-left flex-1 relative min-w-0 pointer-events-none">
          <div className="flex items-start justify-between gap-3">
            <p className="font-serif font-bold text-lg text-foreground leading-snug tracking-tight break-words min-w-0 flex-1">
              {full.name}
            </p>
            {!isConfirming && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onShare(full)
                }}
                className="pointer-events-auto relative z-20 min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-sm border-2 border-border bg-card text-muted-foreground hover:border-frame hover:text-foreground transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                aria-label={`Share ${full.name}`}
                title="Share subject"
              >
                <ShareIcon aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed line-clamp-2 break-words">
            {full.config.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-frame/25 bg-surface-deep/60 px-5 py-3 z-20 relative">
          <span className="text-xs font-mono text-muted-foreground tabular-nums truncate min-w-0">
            {countSummary}
          </span>
          {isConfirming ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-bold text-status-danger">
                Delete?
              </span>
              <button
                type="button"
                onClick={() => onDeleteConfirm(full.id)}
                aria-label={`Confirm deletion of ${full.name}`}
                className="border-2 border-status-danger bg-status-danger text-status-danger-foreground hover:bg-foreground hover:border-frame hover:text-background rounded-sm min-h-[44px] sm:min-h-[30px] px-2.5 py-0.5 text-xs font-mono font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={onDeleteCancel}
                aria-label={`Cancel deletion of ${full.name}`}
                className="border-2 border-frame bg-card text-foreground hover:bg-secondary rounded-sm min-h-[44px] sm:min-h-[30px] px-2.5 py-0.5 text-xs font-mono font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                No
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemoveClick(full.id)
                }}
                className="min-h-[44px] sm:min-h-[32px] px-2 py-1 text-xs font-mono text-muted-foreground hover:text-status-danger underline underline-offset-2 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                aria-label={`Remove ${full.name}`}
              >
                Remove
              </button>
              <button
                type="button"
                onClick={() => onSelect(full)}
                className="border-2 border-frame bg-accent text-accent-foreground hover:bg-foreground hover:text-background rounded-sm min-h-[44px] sm:min-h-[32px] px-3.5 py-1 text-xs font-mono font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Open →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
