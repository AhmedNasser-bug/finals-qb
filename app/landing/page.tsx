import type { Metadata } from "next"
import { LandingPage } from "@/components/landing/landing-page"

export const metadata: Metadata = {
  title: "Finalist | Exam Mastery Protocol",
  description:
    "Rehearse your finals with Speedrun, Survival, Hardcore, and SuperMemo SM-2 spaced retrieval across 693 STEM and Arabic RTL questions.",
}

export default function LandingRoute() {
  return <LandingPage />
}
