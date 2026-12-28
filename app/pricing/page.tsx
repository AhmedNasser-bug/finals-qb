"use client"

import React, { useState, useCallback } from "react"
import Link from "next/link"
import {
  Sparkles,
  Check,
  Zap,
  ShieldCheck,
  Crown,
  ArrowLeft,
  ExternalLink,
  Loader2,
  AlertTriangle,
} from "lucide-react"
import { usePurchases } from "@/lib/revenuecat/purchases-context"
import {
  FINALISTS_AI_PLANS,
  type FinalistsAiPlanConfig,
} from "@/lib/revenuecat/revenuecat-types"
import type { Package } from "@revenuecat/purchases-js"
import { RevenueCatLogo, RevenueCatBadge } from "@/components/mold/payment/revenuecat-logo"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

const COMPARISON_ROWS: ReadonlyArray<{
  capability: string
  free: string
  pro: string
}> = [
  { capability: "Included Practice Quizzes", free: "Unlimited", pro: "Unlimited" },
  { capability: "All 7 Game Modes (Speedrun, Survival, Blitz)", free: "Included", pro: "Included" },
  { capability: "One-Click Server-Side AI Subject & Exam Synthesis", free: "BYO Prompt", pro: "Unlimited" },
  { capability: "KaTeX Math, Mermaid Diagrams & Arabic RTL", free: "Manual JSON", pro: "Auto-Generated" },
  { capability: "SM-2 Spaced Repetition & Memory Heatmap", free: "Included", pro: "Included + AI Synthesis" },
  { capability: "RevenueCat Self-Service Management", free: "—", pro: "1-Click Portal" },
]

export default function PricingPage() {
  const {
    hasAiEntitlement,
    customerInfo,
    currentOffering,
    purchasePackage,
    presentNativePaywall,
    openCustomerCenter,
  } = usePurchases()

  const [selectedPlanId, setSelectedPlanId] = useState<string>("yearly")
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [purchaseError, setPurchaseError] = useState<string | null>(null)
  const [purchaseSuccess, setPurchaseSuccess] = useState(false)

  const findRcPackageForPlan = useCallback(
    (planId: string): Package | undefined => {
      if (!currentOffering?.availablePackages) return undefined
      const targetPlan = FINALISTS_AI_PLANS.find((p) => p.id === planId)
      return currentOffering.availablePackages.find(
        (pkg: Package) =>
          pkg.identifier.toLowerCase().includes(planId) ||
          (targetPlan && pkg.rcBillingProduct?.identifier === targetPlan.productId)
      )
    },
    [currentOffering]
  )

  const handleCheckout = async (plan: FinalistsAiPlanConfig) => {
    setIsPurchasing(true)
    setPurchaseError(null)
    setPurchaseSuccess(false)

    try {
      const rcPkg = findRcPackageForPlan(plan.id)
      if (rcPkg) {
        await purchasePackage(rcPkg)
        setPurchaseSuccess(true)
      } else {
        await presentNativePaywall()
        setPurchaseSuccess(true)
      }
    } catch (err: unknown) {
      const errorMsg = (err as Error)?.message || "Purchase failed or was cancelled."
      if (
        !errorMsg.toLowerCase().includes("cancelled") &&
        !errorMsg.toLowerCase().includes("user")
      ) {
        setPurchaseError(errorMsg)
      }
    } finally {
      setIsPurchasing(false)
    }
  }

  const handleLaunchNativePaywall = async () => {
    setIsPurchasing(true)
    setPurchaseError(null)
    try {
      await presentNativePaywall()
      setPurchaseSuccess(true)
    } catch (err: unknown) {
      const errorMsg = (err as Error)?.message || "Paywall presentation failed."
      if (!errorMsg.toLowerCase().includes("cancelled")) {
        setPurchaseError(errorMsg)
      }
    } finally {
      setIsPurchasing(false)
    }
  }

  return (
    <div className="min-h-screen tex-surface text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      {/* Top Navigation Strip */}
      <header className="w-full border-b-2 border-frame bg-surface-deep sticky top-0 z-40 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className={`inline-flex items-center gap-2 py-1.5 min-h-[28px] text-foreground hover:text-status-warning transition-colors font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm ${FOCUS_CLASS}`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>RETURN TO MASTERY PROTOCOL</span>
        </Link>

        {/* RevenueCat Header Recognition Badge */}
        <RevenueCatBadge label="MADE WITH REVENUECAT" />
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 flex flex-col items-center">
        {/* Hero Section */}
        <div className="text-center max-w-2xl mb-12">
          <div className="ink-stamp inline-flex items-center gap-2 px-3 py-1 bg-foreground text-background rounded-sm text-[10px] tracking-[0.16em] mb-4">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>FINALIST AI GENERATION ACCESS</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight leading-[1.04] text-foreground break-words">
            Autonomous{" "}
            <span className="italic underline decoration-primary decoration-4 underline-offset-4">
              Exam Synthesis
            </span>
          </h1>
          <p className="mt-4 font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
            Generate complete subjects, custom question banks, and flashcard decks on demand.
            Integrated with modern cognitive reinforcement and spaced repetition.
          </p>

          {/* Prominent "Made with RevenueCat" Recognition Card */}
          <div className="mt-6 inline-flex flex-wrap items-center gap-3 px-4 py-3 ink-frame-sm bg-card rounded-sm max-w-full">
            <div className="p-2 rounded-sm bg-surface-deep border-2 border-frame flex items-center justify-center shrink-0">
              <RevenueCatLogo className="w-5 h-5 text-status-danger shrink-0" aria-hidden={true} />
            </div>
            <div className="text-left min-w-0">
              <span className="block font-mono text-[11px] tracking-[0.14em] text-status-danger font-bold uppercase">
                MADE WITH REVENUECAT
              </span>
              <span className="block text-[11px] text-muted-foreground font-mono">
                Official Web Billing SDK &amp; Entitlement Engine
              </span>
            </div>
            <a
              href="https://www.revenuecat.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`ink-btn bg-card text-foreground hover:bg-secondary p-1.5 rounded-sm shrink-0 ${FOCUS_CLASS}`}
              title="Visit RevenueCat"
              aria-label="Visit RevenueCat website"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Customer Status Banner */}
        {hasAiEntitlement && (
          <div className="w-full max-w-5xl mb-8 p-4 sm:p-5 ink-frame-sm bg-card border-l-4 border-l-status-success rounded-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-[200px] flex-1">
              <ShieldCheck className="w-6 h-6 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-mono text-sm font-bold text-status-success uppercase tracking-[0.12em]">
                  FINALIST AI PASS IS ACTIVE
                </p>
                <p className="font-sans text-xs text-foreground mt-0.5 leading-relaxed">
                  Your account has unlimited access to AI Subject and Question Generation.
                </p>
              </div>
            </div>

            {customerInfo?.managementURL ? (
              <button
                type="button"
                onClick={() => openCustomerCenter()}
                className={`ink-btn bg-status-success text-status-success-foreground px-4 py-2 font-mono text-xs font-bold tracking-[0.14em] uppercase rounded-sm inline-flex items-center gap-2 shrink-0 cursor-pointer ${FOCUS_CLASS}`}
              >
                <span>CUSTOMER CENTER</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <span className="ink-stamp bg-status-success text-status-success-foreground px-3 py-1 text-[10px] rounded-sm shrink-0">
                PERPETUAL ACCESS
              </span>
            )}
          </div>
        )}

        {/* Feedback alerts */}
        {purchaseError && (
          <div
            role="alert"
            className="w-full max-w-5xl mb-6 p-4 border-2 border-status-danger border-l-4 bg-card text-status-danger text-xs font-mono font-semibold rounded-sm flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">{purchaseError}</span>
          </div>
        )}

        {purchaseSuccess && (
          <div
            role="status"
            aria-live="polite"
            className="w-full max-w-5xl mb-6 p-4 border-2 border-status-success border-l-4 bg-card text-status-success text-xs font-mono font-semibold rounded-sm flex items-start gap-3"
          >
            <Check className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">
              Success! Entitlement verified. Finalist AI features are unlocked!
            </span>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-12 pt-2">
          {FINALISTS_AI_PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id
            const isPopular = plan.popular
            const isPlanBusy = isPurchasing && isSelected

            return (
              <article
                key={plan.id}
                tabIndex={0}
                aria-current={isSelected ? "true" : undefined}
                onClick={() => setSelectedPlanId(plan.id)}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault()
                    setSelectedPlanId(plan.id)
                  }
                }}
                className={`relative flex flex-col justify-between p-6 pt-7 rounded-sm cursor-pointer transition-colors ${FOCUS_CLASS} ${
                  isSelected
                    ? "ink-frame bg-card border-t-4 border-t-primary"
                    : "border-2 border-frame/50 bg-surface-deep hover:border-frame hover:bg-card"
                }`}
              >
                {plan.badge && (
                  <div
                    className={`ink-stamp absolute -top-3 left-5 px-3 py-0.5 text-[10px] leading-none rounded-sm whitespace-nowrap ${
                      isPopular
                        ? "bg-primary text-primary-foreground"
                        : "bg-foreground text-background"
                    }`}
                  >
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-1 mb-2">
                    <span className="font-serif text-xl font-bold tracking-tight text-foreground leading-tight">
                      {plan.title}
                    </span>
                    {isPopular && (
                      <Crown className="w-5 h-5 text-status-warning shrink-0" aria-hidden="true" />
                    )}
                  </div>

                  {isSelected && (
                    <span className="ink-stamp inline-flex items-center gap-1 bg-foreground text-background px-2 py-0.5 text-[9px] leading-none rounded-sm mb-2">
                      <Check className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                      <span>SELECTED</span>
                    </span>
                  )}

                  <div className="flex flex-wrap items-baseline gap-1.5 my-4">
                    <span className="font-mono tabular-nums text-4xl font-extrabold text-foreground">
                      {plan.price}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">{plan.period}</span>
                  </div>

                  <p className="font-sans text-xs text-muted-foreground mb-6 leading-relaxed">
                    {plan.billingSubtext}
                  </p>

                  <div className="border-t-2 border-frame/25 pt-4 space-y-3">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-left">
                        <Check
                          className="w-4 h-4 text-status-success shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="font-sans text-xs text-foreground leading-snug">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t-2 border-frame/25">
                  <button
                    type="button"
                    disabled={isPurchasing}
                    aria-busy={isPlanBusy}
                    aria-pressed={isSelected}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedPlanId(plan.id)
                      handleCheckout(plan)
                    }}
                    className={`w-full py-3 px-4 font-mono text-xs font-bold tracking-[0.14em] uppercase rounded-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS_CLASS} ${
                      isSelected
                        ? "ink-btn-primary"
                        : "ink-btn bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    {isPlanBusy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>PROCESSING...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {plan.id === "lifetime"
                            ? "GET LIFETIME PASS"
                            : isSelected
                            ? "CONTINUE WITH PLAN"
                            : "CHOOSE PLAN"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        {/* Alternative Native Paywall Trigger */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 text-center mb-16">
          <span className="font-mono text-xs text-muted-foreground">
            Prefer standard RevenueCat modal checkout?
          </span>
          <button
            type="button"
            onClick={handleLaunchNativePaywall}
            disabled={isPurchasing}
            aria-busy={isPurchasing}
            className={`py-1.5 min-h-[28px] inline-flex items-center font-mono text-xs font-bold text-foreground hover:text-status-warning underline underline-offset-4 uppercase tracking-[0.12em] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed rounded-sm ${FOCUS_CLASS}`}
          >
            LAUNCH REVENUECAT HOSTED PAYWALL OVERLAY →
          </button>
        </div>

        {/* Feature Comparison Table */}
        <section className="w-full max-w-4xl ink-frame bg-card rounded-sm mb-16 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b-2 border-frame bg-surface-deep flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-status-warning shrink-0" aria-hidden="true" />
            <h2 className="font-serif text-xl sm:text-2xl font-black tracking-tight text-foreground">
              Tier Comparison Matrix
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-frame bg-surface-deep/60 text-foreground uppercase">
                  <th scope="col" className="py-3 px-4 font-bold">
                    CAPABILITY
                  </th>
                  <th scope="col" className="py-3 px-4 font-bold text-center">
                    CORE (FREE)
                  </th>
                  <th
                    scope="col"
                    className="py-3 px-4 font-bold text-center text-foreground bg-primary/15 border-l-2 border-frame/30"
                  >
                    FINALIST AI PASS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-frame/25 text-foreground">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.capability}>
                    <td className="py-3 px-4 font-sans text-xs sm:text-sm font-medium text-foreground">
                      {row.capability}
                    </td>
                    <td className="py-3 px-4 text-center text-muted-foreground">
                      {row.free === "—" ? (
                        <>
                          <span aria-hidden="true">—</span>
                          <span className="sr-only">Not included</span>
                        </>
                      ) : (
                        <span className="text-foreground">{row.free}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-foreground bg-primary/15 border-l-2 border-frame/30">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <Check
                          className="w-3.5 h-3.5 text-status-success shrink-0"
                          aria-hidden="true"
                        />
                        <span>{row.pro}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer */}
        <footer className="w-full max-w-4xl border-t-2 border-frame pt-6 pb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-2.5 min-w-0">
            <RevenueCatLogo className="w-5 h-5 text-status-danger shrink-0" aria-hidden={true} />
            <span className="font-semibold text-foreground break-words">
              Built with RevenueCat Web Billing SDK &amp; Stripe
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className={`py-1.5 min-h-[28px] inline-flex items-center text-foreground hover:text-status-warning hover:underline underline-offset-4 transition-colors rounded-sm ${FOCUS_CLASS}`}
            >
              HOME
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/guide"
              className={`py-1.5 min-h-[28px] inline-flex items-center text-foreground hover:text-status-warning hover:underline underline-offset-4 transition-colors rounded-sm ${FOCUS_CLASS}`}
            >
              USER GUIDE
            </Link>
            <span aria-hidden="true">•</span>
            <a
              href="https://www.revenuecat.com/docs/web/web-billing"
              target="_blank"
              rel="noopener noreferrer"
              className={`py-1.5 min-h-[28px] text-foreground hover:text-status-warning hover:underline underline-offset-4 transition-colors inline-flex items-center gap-1 rounded-sm ${FOCUS_CLASS}`}
            >
              <span>REVENUECAT DOCS</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </footer>
      </main>
    </div>
  )
}
