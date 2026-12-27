import { cn } from "@/lib/utils"

export interface HeaderProps {
  onQuit: () => void
  progress: number
  position: string
  round: number
  confident: number
  learning: number
}

export function Header({
  onQuit,
  progress,
  position,
  round,
  confident,
  learning,
}: HeaderProps) {
  const clampedProgress = Math.max(0, Math.min(100, progress))

  return (
    <header className="border-b-2 border-frame tex-surface-deep px-3 sm:px-5 py-3 flex flex-col gap-2.5 min-w-0">
      {/* Top row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <span className="text-xs font-mono font-bold text-foreground tracking-[0.16em] uppercase">
            FLASHCARDS
          </span>
          <span className="ink-stamp px-2 py-0.5 text-[10px] rounded-sm bg-primary text-primary-foreground tabular-nums">
            ROUND {round}
          </span>
        </div>
        <button
          type="button"
          onClick={onQuit}
          className="ink-btn bg-card hover:bg-secondary text-foreground text-[11px] font-mono font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          QUIT
        </button>
      </div>

      {/* Progress bar (h-3 with border-2 gives 8px inner fill >= 6px) */}
      <div
        className="h-3 bg-card border-2 border-frame rounded-sm overflow-hidden"
        role="meter"
        aria-label="Deck progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedProgress)}
      >
        <style>{`
          .fc-header-progress {
            width: ${clampedProgress}%;
          }
        `}</style>
        <div
          className={cn(
            "h-full bg-primary transition-all duration-300 fc-header-progress",
            clampedProgress > 0 && clampedProgress < 100 && "border-r-2 border-frame"
          )}
        />
      </div>

      {/* Rich stats rail */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-mono font-bold text-foreground tabular-nums">{position}</span>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-status-success tabular-nums inline-flex items-center gap-1">
            <span aria-hidden="true">✓</span>
            <span>KNOWN {confident}</span>
          </span>
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-status-danger tabular-nums inline-flex items-center gap-1">
            <span aria-hidden="true">✕</span>
            <span>LEARNING {learning}</span>
          </span>
        </div>
      </div>
    </header>
  )
}

export interface StatCellProps {
  label: string
  value: string
  color: string
  borderColor: string
}

export function StatCell({
  label,
  value,
  color,
  borderColor,
}: StatCellProps) {
  return (
    <div className={cn("ink-frame-sm flex flex-col gap-1 p-3 rounded-sm bg-card min-w-0", borderColor)}>
      <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.12em] truncate">
        {label}
      </span>
      <span className={cn("text-xl sm:text-2xl font-mono font-bold tabular-nums", color)}>{value}</span>
    </div>
  )
}

export interface ScorePillProps {
  label: string
  count: number
  color: "emerald" | "red" | "success" | "danger"
}

export function ScorePill({
  label,
  count,
  color,
}: ScorePillProps) {
  const isPositive = color === "emerald" || color === "success"
  const cls = isPositive
    ? "border-status-success bg-card text-status-success"
    : "border-status-danger bg-card text-status-danger"
  const symbol = isPositive ? "✓" : "✕"

  return (
    <div className={cn("ink-frame-sm inline-flex items-center gap-2 px-3 py-1.5 rounded-sm", cls)}>
      <span className="text-sm font-mono font-bold" aria-hidden="true">{symbol}</span>
      <span className="text-lg font-mono font-bold tabular-nums">{count}</span>
      <span className="text-[10px] font-mono font-bold uppercase tracking-[0.12em]">{label}</span>
    </div>
  )
}

export interface DistributionBarProps {
  confident: number
  neutral: number
  learning: number
  total: number
}

export function DistributionBar({
  confident,
  neutral,
  learning,
  total,
}: DistributionBarProps) {
  const safeTotal = total > 0 ? total : 1
  const confPct = (confident / safeTotal) * 100
  const neutralPct = (neutral / safeTotal) * 100
  const learnPct = (learning / safeTotal) * 100

  return (
    <div
      role="img"
      aria-label={`Deck distribution: ${confident} confident, ${neutral} neutral, ${learning} learning out of ${total}`}
      className="h-4 rounded-sm overflow-hidden flex divide-x-2 divide-frame bg-card border-2 border-frame"
    >
      <style>{`
        .fc-dist-conf { width: ${confPct}%; }
        .fc-dist-neutral { width: ${neutralPct}%; }
        .fc-dist-learn { width: ${learnPct}%; }
      `}</style>
      {confPct > 0 && (
        <div className="bg-status-success transition-all duration-500 fc-dist-conf" />
      )}
      {neutralPct > 0 && (
        <div className="bg-surface-deep transition-all duration-500 fc-dist-neutral" />
      )}
      {learnPct > 0 && (
        <div className="bg-status-danger transition-all duration-500 fc-dist-learn" />
      )}
    </div>
  )
}
