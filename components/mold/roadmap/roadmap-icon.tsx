import React from "react"
import {
  InkBlitzSparkIllustration,
  InkHardcoreFlameIllustration,
  InkLocalDecksIllustration,
  InkRevisionBinderIllustration,
  InkScantronPencilIllustration,
  InkStopwatchIllustration,
  InkSurvivalShieldIllustration,
  InkTrophyMedalIllustration,
  type InkIllustrationProps,
} from "@/components/mold/common/ink-illustrations"
import {
  InkBossSkullIllustration,
  InkChillSnailIllustration,
  InkCramMugIllustration,
  InkPanicAlarmIllustration,
  InkPaperPlaneIllustration,
  InkRocketPencilIllustration,
  InkStudyDuckIllustration,
  InkTickingBombIllustration,
} from "@/components/mold/roadmap/roadmap-doodles"
import type { RoadmapIconId } from "@/lib/roadmap/roadmap-icons"

const ICON_COMPONENTS: Record<RoadmapIconId, React.ComponentType<InkIllustrationProps>> = {
  "scantron-pencil": InkScantronPencilIllustration,
  "local-decks": InkLocalDecksIllustration,
  "revision-binder": InkRevisionBinderIllustration,
  "cram-mug": InkCramMugIllustration,
  "paper-plane": InkPaperPlaneIllustration,
  "rubber-duck": InkStudyDuckIllustration,
  "chill-snail": InkChillSnailIllustration,
  stopwatch: InkStopwatchIllustration,
  "blitz-spark": InkBlitzSparkIllustration,
  "panic-alarm": InkPanicAlarmIllustration,
  "rocket-pencil": InkRocketPencilIllustration,
  "hardcore-flame": InkHardcoreFlameIllustration,
  "survival-shield": InkSurvivalShieldIllustration,
  "ticking-bomb": InkTickingBombIllustration,
  "boss-skull": InkBossSkullIllustration,
  "trophy-medal": InkTrophyMedalIllustration,
}

export interface RoadmapIconProps extends InkIllustrationProps {
  id: RoadmapIconId
}

export function RoadmapIcon({ id, className, boil = "twitch" }: RoadmapIconProps) {
  const Component = ICON_COMPONENTS[id] ?? InkScantronPencilIllustration
  return <Component className={className} boil={boil} />
}
