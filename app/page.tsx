import { ActiveSessionClient } from "@/components/mold/home/active-session-client"
import { LandingPage } from "@/components/landing/landing-page"
import { RootSessionGate } from "@/components/landing/root-session-gate"

interface HomePageProps {
  searchParams: Promise<{ subject?: string }>
}

export default async function Home({ searchParams }: HomePageProps) {
  const params = await searchParams
  if (params?.subject) {
    return <ActiveSessionClient />
  }

  return (
    <RootSessionGate>
      <LandingPage />
    </RootSessionGate>
  )
}
