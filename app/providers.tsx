"use client"

import type React from "react"
import { SafeAuthProvider } from "@/lib/user-storage"
import { ColorThemeProvider } from "@/lib/themes/theme-context"
import { GraphicsProvider } from "@/lib/graphics/graphics-context"
import { InkAtmosphereLayer } from "@/components/mold/common/ink-atmosphere-layer"
import { PageLayoutProvider } from "@/lib/layouts/layout-context"
import { StatsProvider } from "@/lib/game/stats-context"
import { PurchasesProvider } from "@/lib/revenuecat/purchases-context"
import { AchievementProvider } from "@/lib/achievement-engine"
import { GlobalAchievementToasts } from "@/components/mold/achievement/achievement-toast"
import { PaywallModal } from "@/components/mold/payment/paywall-modal"

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SafeAuthProvider>
      <ColorThemeProvider>
        <GraphicsProvider>
          <PageLayoutProvider>
            <StatsProvider>
              <PurchasesProvider>
                <AchievementProvider>
                  {children}
                  <PaywallModal />
                  <GlobalAchievementToasts />
                </AchievementProvider>
              </PurchasesProvider>
            </StatsProvider>
          </PageLayoutProvider>
          <InkAtmosphereLayer />
        </GraphicsProvider>
      </ColorThemeProvider>
    </SafeAuthProvider>
  )
}
