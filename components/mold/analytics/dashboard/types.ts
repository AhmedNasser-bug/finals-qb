export type ActiveTab = "clarity" | "lighthouse" | "stream" | "pedagogical"

export interface FrictionSummary {
  totalSessions: number
  totalClicks: number
  rageClicks: number
  deadClicks: number
  excessiveScrolls: number
  quickBacks: number
  frictionIndex: number
}

export const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export const ANALYTICS_TABS: ReadonlyArray<{ id: ActiveTab; label: string; isStream?: boolean }> = [
  { id: "clarity", label: "1. BEHAVIORAL RUM (CLARITY)" },
  { id: "lighthouse", label: "2. GOOGLE LIGHTHOUSE AUDIT" },
  { id: "stream", label: "3. LIVE EVENT STREAM", isStream: true },
  { id: "pedagogical", label: "4. PEDAGOGICAL & A/B STUDY" },
]
