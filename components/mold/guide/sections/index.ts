import type { ComponentType } from "react"
import type { SectionId } from "@/lib/guide/guide-constants"
import type { SectionProps } from "./shared"
import { OverviewSection } from "./overview-section"
import { QuickStartSection } from "./quick-start-section"
import { RoadmapSection } from "./roadmap-section"
import { GameModesSection } from "./game-modes-section"
import { AchievementsSection } from "./achievements-section"
import { ScienceSection } from "./science-section"
import { ScoringSection } from "./scoring-section"
import { FlashcardsSection } from "./flashcards-section"
import { AIImportSection } from "./ai-import-section"
import { GraphicsSection } from "./graphics-section"
import { ShortcutsSection } from "./shortcuts-section"
import { TipsSection } from "./tips-section"
import { ProjectLinksSection } from "./project-links-section"

export {
  GUIDE_FOCUS_CLASS,
  HingeDivider,
  SectionHeader,
  type SectionProps,
} from "./shared"
export {
  OverviewSection,
  QuickStartSection,
  RoadmapSection,
  GameModesSection,
  AchievementsSection,
  ScienceSection,
  ScoringSection,
  FlashcardsSection,
  AIImportSection,
  GraphicsSection,
  ShortcutsSection,
  TipsSection,
  ProjectLinksSection,
}

export const SECTION_COMPONENTS: Record<SectionId, ComponentType<SectionProps>> = {
  overview: OverviewSection,
  "quick-start": QuickStartSection,
  roadmap: RoadmapSection,
  "game-modes": GameModesSection,
  achievements: AchievementsSection,
  "the-science": ScienceSection,
  scoring: ScoringSection,
  flashcards: FlashcardsSection,
  "ai-import": AIImportSection,
  graphics: GraphicsSection,
  shortcuts: ShortcutsSection,
  tips: TipsSection,
  "project-links": ProjectLinksSection,
}
