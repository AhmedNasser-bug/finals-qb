"use client"

import { ArrowRight, BookOpen, Check, Flame, Zap } from "lucide-react"
import { GAME_MODES, type GameMode, type GameModeId } from "@/lib/mold-types"
import { cn } from "@/lib/utils"
import {
  InkBlitzSparkIllustration,
  InkHardcoreFlameIllustration,
  InkLocalDecksIllustration,
  InkRevisionBinderIllustration,
  InkScantronPencilIllustration,
  InkStopwatchIllustration,
  InkSurvivalShieldIllustration,
} from "@/components/mold/common/ink-illustrations"

interface ModeSelectorProps {
  selected: GameModeId
  onSelect: (id: GameModeId) => void
  onLaunch?: () => void
  className?: string
}

const MODE_ICONS: Record<GameModeId, React.ReactNode> = {
  speedrun:        <InkStopwatchIllustration className="w-8 h-8" />,
  blitz:           <InkBlitzSparkIllustration className="w-8 h-8" />,
  hardcore:        <InkHardcoreFlameIllustration className="w-8 h-8" />,
  survival:        <InkSurvivalShieldIllustration className="w-8 h-8" />,
  practice:        <InkScantronPencilIllustration className="w-8 h-8" />,
  flashcards:      <InkLocalDecksIllustration className="w-8 h-7" />,
  "full-revision": <InkRevisionBinderIllustration className="w-8 h-8" />,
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
  const radiusClass = indexNumber % 3 === 1 ? "r-a" : indexNumber % 3 === 2 ? "r-b" : "r-c"

  const canLaunch = Boolean(onLaunch)

  const tooltipTitle = `Mode: ${mode.label} (${mode.tag.toUpperCase()}) — ${mode.description}. ${
    isSelected
      ? canLaunch
        ? "Currently selected. Click again or double-click to start immediately."
        : "Currently selected."
      : "Click to select this mode."
  }`

  const ariaLabel = `${mode.label} mode, ${mode.tag} tag, index ${indexNumber}. ${mode.description}. ${
    isSelected
      ? canLaunch
        ? "Active mode. Press Enter to launch."
        : "Active mode."
      : "Click to select."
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
        "group sketch-card sketch-card-sm sketch-hover text-left focus-ring cursor-pointer w-full block rounded-sm active:translate-x-[2px] active:translate-y-[2px] active:scale-[0.985]",
        radiusClass
      )}
    >
      {isSelected && (
        <>
          <span className="corner-tick" aria-hidden="true" />
          <span className="corner-tick corner-tick-br" aria-hidden="true" />
        </>
      )}
      <span
        className={cn(
          "sketch-inner relative flex flex-col gap-4 p-4 sm:p-5 min-h-[168px] justify-between overflow-hidden transition-colors",
          topAccentClass,
          isSelected
            ? "bg-card text-foreground"
            : "bg-card text-foreground group-hover:bg-surface-deep"
        )}
      >
        {isSelected && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-primary/15 pointer-events-none"
          />
        )}
        <span className="relative z-10 flex items-start justify-between gap-2 w-full select-none">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "w-11 h-11 shrink-0 flex items-center justify-center rounded-sm border-2 transition-colors duration-150",
                isSelected
                  ? "bg-surface-deep border-frame"
                  : "bg-surface-deep border-frame/70 group-hover:border-frame"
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
          </span>
          <span className="flex items-center gap-1.5 flex-wrap justify-end">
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
          </span>
        </span>

        <span className="relative z-10 block space-y-1.5 min-w-0">
          <span className="block text-lg font-black leading-tight font-serif tracking-tight text-foreground break-words">
            {mode.label}
          </span>
          <span
            className={cn(
              "block text-xs leading-relaxed font-sans font-medium line-clamp-2",
              isSelected ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {mode.description}
          </span>
        </span>

        <span
          className={cn(
            "relative z-10 font-mono text-[10px] uppercase tracking-[0.14em] border-t-2 pt-2.5 w-full font-bold flex items-center justify-between gap-2",
            isSelected
              ? "border-frame text-foreground"
              : "border-frame/25 text-muted-foreground group-hover:text-foreground group-hover:border-frame/60"
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            {isSelected && <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />}
            <span>{isSelected ? (canLaunch ? "CLICK AGAIN TO START" : "ACTIVE MODE") : "SELECT MODE"}</span>
          </span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </span>
      </span>
    </button>
  )
}
