"use client"

import { ArrowRight, BookOpen, Check, Flame, Zap } from "lucide-react"
import { GAME_MODES, type GameMode, type GameModeId } from "@/lib/mold-types"
import { cn } from "@/lib/utils"

interface ModeSelectorProps {
  selected: GameModeId
  onSelect: (id: GameModeId) => void
  onLaunch?: () => void
  className?: string
}

const MODE_ICONS: Record<GameModeId, React.ReactNode> = {
  speedrun:      <SpeedrunIcon />,
  blitz:         <BlitzIcon />,
  hardcore:      <HardcoreIcon />,
  survival:      <SurvivalIcon />,
  practice:      <PracticeIcon />,
  flashcards:    <FlashcardsIcon />,
  "full-revision": <FullRevisionIcon />,
}

export function ModeSelector({ selected, onSelect, onLaunch, className }: ModeSelectorProps) {
  const challengeModes = GAME_MODES.filter((m) => m.category === "challenge")
  const learningModes  = GAME_MODES.filter((m) => m.category === "learning")

  return (
    <section className={cn("flex flex-col gap-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-mono font-bold tracking-[0.16em] text-muted-foreground uppercase">
          Choose Study Mode
        </h2>
      </div>

      <div className="flex flex-col gap-5">
        {/* Challenge group */}
        <ModeGroup
          label="Challenge Regimes"
          modes={challengeModes}
          selected={selected}
          onSelect={onSelect}
          onLaunch={onLaunch}
          accent="danger"
          startIndex={1}
        />
        {/* Learning group */}
        <ModeGroup
          label="Learning & Practice Modules"
          modes={learningModes}
          selected={selected}
          onSelect={onSelect}
          onLaunch={onLaunch}
          accent="success"
          startIndex={challengeModes.length + 1}
        />
      </div>
    </section>
  )
}

interface ModeGroupProps {
  label: string
  modes: GameMode[]
  selected: GameModeId
  onSelect: (id: GameModeId) => void
  onLaunch?: () => void
  accent: "danger" | "success"
  startIndex: number
}

function ModeGroup({ label, modes, selected, onSelect, onLaunch, accent, startIndex }: ModeGroupProps) {
  const isDanger = accent === "danger"
  const GroupIcon = isDanger ? Flame : BookOpen
  const headingColor = isDanger ? "text-status-danger" : "text-status-success"
  const groupBadgeClass = isDanger
    ? "bg-status-danger text-status-danger-foreground border-frame"
    : "bg-status-success text-status-success-foreground border-frame"

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className={cn("text-xs font-mono tracking-[0.14em] font-bold uppercase flex items-center gap-1.5", headingColor)}>
          <GroupIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </p>
        <span className={cn("ink-stamp text-[10px] px-2 py-0.5 tabular-nums whitespace-nowrap", groupBadgeClass)}>
          {modes.length} MODES
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {modes.map((mode, idx) => {
          const isLastAndOdd = idx === modes.length - 1 && modes.length % 2 !== 0
          const staggerClass = `ink-stagger-${Math.min(idx + 1, 6)}`
          return (
            <div key={mode.id} className={cn(isLastAndOdd && "sm:col-span-2", "animate-ink-snap", staggerClass)}>
              <ModeCard
                mode={mode}
                indexNumber={startIndex + idx}
                icon={MODE_ICONS[mode.id]}
                isSelected={selected === mode.id}
                onSelect={onSelect}
                onLaunch={onLaunch}
                accent={accent}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface ModeCardProps {
  mode: GameMode
  indexNumber: number
  icon: React.ReactNode
  isSelected: boolean
  onSelect: (id: GameModeId) => void
  onLaunch?: () => void
  accent: "danger" | "success"
}

function ModeCard({
  mode,
  indexNumber,
  icon,
  isSelected,
  onSelect,
  onLaunch,
  accent,
}: ModeCardProps) {
  let tagClass = "bg-surface-deep text-foreground border-frame"
  if (mode.id === "practice") {
    tagClass = "bg-status-warning text-status-warning-foreground border-frame"
  } else if (mode.id === "flashcards") {
    tagClass = "bg-status-success text-status-success-foreground border-frame"
  } else if (mode.category === "challenge") {
    tagClass = "bg-status-danger text-status-danger-foreground border-frame"
  } else {
    tagClass = "bg-status-info text-status-info-foreground border-frame"
  }

  const topAccentClass = accent === "danger" ? "border-t-4 border-t-status-danger" : "border-t-4 border-t-status-success"

  const tooltipTitle = `Mode: ${mode.label} (${mode.tag.toUpperCase()}) — ${mode.description}. ${
    isSelected ? "Currently selected. Click again or double-click to start immediately." : "Click to select this mode."
  }`

  const ariaLabel = `${mode.label} mode, ${mode.tag} tag, index ${indexNumber}. ${mode.description}. ${
    isSelected ? "Active mode. Press Enter to launch." : "Click to select."
  }`

  return (
    <button
      type="button"
      onClick={() => {
        if (isSelected && onLaunch) {
          onLaunch()
        } else {
          onSelect(mode.id)
        }
      }}
      onDoubleClick={() => {
        onSelect(mode.id)
        if (onLaunch) onLaunch()
      }}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
      title={tooltipTitle}
      className={cn(
        "group relative ink-frame-sm ink-btn flex flex-col gap-4 p-4 sm:p-5 rounded-sm text-left focus-ring min-h-[168px] justify-between cursor-pointer w-full",
        topAccentClass,
        isSelected
          ? "bg-primary/15 text-foreground shadow-ink"
          : "bg-card text-foreground hover:bg-surface-deep"
      )}
    >
      <div className="flex items-start justify-between gap-2 w-full select-none">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "shrink-0 p-1.5 rounded-sm border-2 transition-colors duration-150",
              isSelected
                ? "bg-foreground text-background border-frame"
                : "bg-surface-deep text-foreground border-frame/60 group-hover:border-frame"
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
          <kbd
            className={cn(
              "text-[10px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded-sm border-2 leading-none",
              isSelected
                ? "bg-foreground text-background border-frame"
                : "bg-surface-deep text-foreground border-frame/60"
            )}
            aria-hidden="true"
          >
            [{indexNumber}]
          </kbd>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          {isSelected && (
            <span className="ink-stamp inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 bg-foreground text-background border-frame leading-none shrink-0">
              <Check className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              ACTIVE
            </span>
          )}
          <span
            className={cn(
              "ink-stamp text-[9px] px-2 py-0.5 leading-none shrink-0 whitespace-nowrap",
              tagClass
            )}
            title={`Tag: ${mode.tag}`}
          >
            {mode.tag.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 min-w-0">
        <p className="text-lg font-black leading-tight font-serif tracking-tight text-foreground break-words">
          {mode.label}
        </p>
        <p
          className={cn(
            "text-xs leading-relaxed font-sans font-medium line-clamp-2",
            isSelected ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {mode.description}
        </p>
      </div>

      <div
        className={cn(
          "font-mono text-[10px] uppercase tracking-[0.14em] border-t-2 pt-2.5 w-full font-bold flex items-center justify-between gap-2",
          isSelected
            ? "border-frame text-foreground"
            : "border-frame/25 text-muted-foreground group-hover:text-foreground group-hover:border-frame/60"
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          {isSelected && <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />}
          <span>{isSelected ? "CLICK AGAIN TO START" : "SELECT MODE"}</span>
        </span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </div>
    </button>
  )
}

// ─── Inline SVG icons (no emoji) ─────────────────────────────────────────────

function SpeedrunIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  )
}
function BlitzIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}
function HardcoreIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  )
}
function SurvivalIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}
function PracticeIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  )
}
function FlashcardsIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}
function FullRevisionIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  )
}
