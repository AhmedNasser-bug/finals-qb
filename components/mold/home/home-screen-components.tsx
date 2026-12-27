import {
  Terminal as TerminalIcon,
  BarChart3,
  BookOpen,
  Trophy,
  RotateCcw,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { AppView } from "./home-screen-types"
import type { GameModeId } from "@/lib/mold-types"

interface MobileBottomNavBarProps {
  view: AppView
  setView: (view: AppView) => void
  handleModeSelect: (id: GameModeId) => void
  setShowEncyclopedia: (show: boolean) => void
  setShowGallery: (show: boolean) => void
  onChangeSubject: () => void
}

export function MobileBottomNavBar({
  view,
  setView,
  handleModeSelect,
  setShowEncyclopedia,
  setShowGallery,
  onChangeSubject,
}: MobileBottomNavBarProps) {
  return (
    <footer className="md:hidden fixed bottom-0 left-0 right-0 h-16 tex-surface-deep border-t-[2.5px] border-frame z-50 flex justify-around items-center px-2 gap-1 select-none" role="contentinfo">
      <button
        type="button"
        onClick={() => {
          setView("home")
          handleModeSelect("speedrun")
        }}
        title="Open Core Dashboard"
        aria-label="Open Core Dashboard"
        aria-current={view === "home" ? "page" : undefined}
        className={cn(
          "flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors focus-ring rounded-sm min-h-[44px] min-w-[48px] px-2 py-1 border-2",
          view === "home"
            ? "bg-primary text-primary-foreground border-frame shadow-ink-sm font-bold"
            : "text-foreground border-transparent hover:bg-secondary hover:border-frame/40"
        )}
      >
        <TerminalIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-mono text-[9px] font-bold tracking-wider">CORE</span>
      </button>

      <button
        type="button"
        onClick={() => setView("stats")}
        title="Open Stats Dashboard"
        aria-label="Open Stats Dashboard"
        aria-current={view === "stats" ? "page" : undefined}
        className={cn(
          "flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors focus-ring rounded-sm min-h-[44px] min-w-[48px] px-2 py-1 border-2",
          view === "stats"
            ? "bg-primary text-primary-foreground border-frame shadow-ink-sm font-bold"
            : "text-foreground border-transparent hover:bg-secondary hover:border-frame/40"
        )}
      >
        <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-mono text-[9px] font-bold tracking-wider">STATS</span>
      </button>

      <button
        type="button"
        onClick={() => setShowEncyclopedia(true)}
        title="Open Encyclopedia"
        aria-label="Data: Open Encyclopedia"
        className="flex flex-col items-center justify-center gap-1 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors cursor-pointer focus-ring rounded-sm min-h-[44px] min-w-[48px] px-2 py-1"
      >
        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-mono text-[9px] font-bold tracking-wider">DATA</span>
      </button>

      <button
        type="button"
        onClick={() => setShowGallery(true)}
        title="Open Achievement Gallery"
        aria-label="Achs: Open Achievement Gallery"
        className="flex flex-col items-center justify-center gap-1 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors cursor-pointer focus-ring rounded-sm min-h-[44px] min-w-[48px] px-2 py-1"
      >
        <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-mono text-[9px] font-bold tracking-wider">ACHS</span>
      </button>

      <button
        type="button"
        onClick={onChangeSubject}
        title="Switch Subject"
        aria-label="Switch Subject"
        className="flex flex-col items-center justify-center gap-1 text-foreground border-2 border-transparent hover:bg-secondary hover:border-frame/40 transition-colors cursor-pointer focus-ring rounded-sm min-h-[44px] min-w-[48px] px-2 py-1"
      >
        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-mono text-[9px] font-bold tracking-wider">SWITCH</span>
      </button>
    </footer>
  )
}
