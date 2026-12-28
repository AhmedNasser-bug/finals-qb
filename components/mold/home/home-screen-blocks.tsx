import { Play } from "lucide-react"
import { ModeSelector } from "./mode-selector"
import { SetupPanel } from "./setup-panel"
import { TelemetryPanel } from "./telemetry-panel"
import { AchievementsPanel } from "./achievements-panel"
import { SessionStatsPanel } from "./session-stats-panel"
import { HeaderWell } from "./header-well"
import { SketchCard } from "@/components/mold/common/sketch-card"

import type { GameModeId, SetupConfig, CategoryData, Achievement, Question } from "@/lib/mold-types"

interface MainContentGridProps {
  // Mode Selection
  selectedMode: GameModeId
  handleModeSelect: (id: GameModeId) => void
  handleInitialize: () => void

  // Configuration
  config: SetupConfig
  handleConfigChange: (patch: Partial<SetupConfig>) => void
  categories: CategoryData[]
  questions?: Question[]
  subjectId?: string

  // Achievements
  unlockedCount: number
  totalAchievementsCount: number
  topAchievements: Achievement[]
  achievements: Achievement[]
  setShowGallery: (show: boolean) => void
}

export function MainContentGrid({
  selectedMode,
  handleModeSelect,
  handleInitialize,
  config,
  handleConfigChange,
  categories,
  questions,
  subjectId,
  unlockedCount,
  totalAchievementsCount,
  topAchievements,
  achievements,
  setShowGallery,
}: MainContentGridProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column: Telemetry, Modes, Setup, CTA */}
      <div className="lg:col-span-8 space-y-8">
        {/* Performance Telemetry panel */}
        <TelemetryPanel />

        {/* Modes Selection Grid */}
        <div className="space-y-4">
          <div className="border-b-2 border-frame pb-2.5 select-none">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2 flex-wrap">
              <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] tabular-nums">
                01
              </span>
              <span className="text-muted-foreground" aria-hidden="true">//</span>
              <span>CHOOSE STUDY REGIME</span>
            </h2>
          </div>
          <ModeSelector
            selected={selectedMode}
            onSelect={handleModeSelect}
            onLaunch={handleInitialize}
          />
        </div>

        {/* Configuration panel (Setup Panel) */}
        <div className="space-y-4">
          <div className="border-b-2 border-frame pb-2.5 select-none">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2 flex-wrap">
              <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] tabular-nums">
                02
              </span>
              <span className="text-muted-foreground" aria-hidden="true">//</span>
              <span>SPECIFY WORKLOAD PARAMETERS</span>
            </h2>
          </div>
          <SketchCard surface="surface" radius="c" innerClassName="p-5 sm:p-6">
            <SetupPanel
              config={config}
              onChange={handleConfigChange}
              selectedMode={selectedMode}
              categories={categories}
              questions={questions}
              subjectId={subjectId}
            />
          </SketchCard>
        </div>

        {/* Action initialize CTA */}
        <button
          type="button"
          onClick={handleInitialize}
          title="Launch active quiz session (Press Enter)"
          aria-label="Launch active quiz session"
          className="ink-btn-primary ink-btn-swoosh w-full min-h-[64px] px-5 py-3 font-mono font-bold text-base sm:text-lg tracking-[0.16em] sm:tracking-[0.2em] flex items-center justify-center gap-3 cursor-pointer uppercase select-none rounded-sm focus-ring"
        >
          <span>INITIALIZE SESSION</span>
          <Play className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Right Column: Achievements, Subject Image, Session Stats */}
      <div className="lg:col-span-4 space-y-8 select-none">
        {/* Achievements panel */}
        <AchievementsPanel
          unlockedCount={unlockedCount}
          totalAchievementsCount={totalAchievementsCount}
          topAchievements={topAchievements}
          hasMoreAchievements={achievements.length > 3}
          totalCount={achievements.length}
          onShowGallery={() => setShowGallery(true)}
        />

        {/* Session stats block */}
        <SessionStatsPanel />
      </div>
    </div>
  )
}
