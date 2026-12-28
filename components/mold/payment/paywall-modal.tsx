"use client"

import React, { useState, useEffect, useCallback, useRef } from "react"
import {
  X,
  Sparkles,
  Check,
  Zap,
  ShieldCheck,
  ExternalLink,
  Crown,
  Loader2,
  AlertTriangle,
} from "lucide-react"
import { usePurchases } from "@/lib/revenuecat/purchases-context"
import {
  FINALISTS_AI_PLANS,
  type FinalistsAiPlanConfig,
} from "@/lib/revenuecat/revenuecat-types"
import type { Package } from "@revenuecat/purchases-js"
import { RevenueCatLogo, RevenueCatBadge } from "./revenuecat-logo"

interface PaywallModalProps {
  isOpen?: boolean
  onClose?: () => void
}

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export function PaywallModal({ isOpen: controlledIsOpen, onClose: controlledOnClose }: PaywallModalProps) {
  const {
    isPaywallOpen,
    closePaywall,
    currentOffering,
    hasAiEntitlement,
    customerInfo,
    purchasePackage,
    presentNativePaywall,
    openCustomerCenter,
  } = usePurchases()

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : isPaywallOpen
  const onClose = controlledOnClose !== undefined ? controlledOnClose : closePaywall

  const [selectedPlanId, setSelectedPlanId] = useState<string>("yearly")
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [purchaseError, setPurchaseError] = useState<string | null>(null)
  const [purchaseSuccess, setPurchaseSuccess] = useState(false)

  const overlayRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  // Mount focus, return focus, and Tab / Shift+Tab focus trap
  useEffect(() => {
    if (!isOpen) return
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const el = overlayRef.current
    if (el) el.focus()

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !el) return

      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.tabIndex >= 0)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === el ||
          !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        last.focus()
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleTab)
    return () => {
      document.removeEventListener("keydown", handleTab)
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus()
      }
    }
  }, [isOpen])

  // Capture-phase Escape dismissal without racing parent listeners
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [isOpen, onClose])

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  // Find matching RC Package for plan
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
        // If package not loaded into offerings yet, attempt presenting native paywall
        await presentNativePaywall()
        setPurchaseSuccess(true)
      }
    } catch (err: unknown) {
      const errorMsg = (err as Error)?.message || "Purchase failed or was cancelled."
      // Don't show scary error if user cancelled
      if (!errorMsg.toLowerCase().includes("cancelled") && !errorMsg.toLowerCase().includes("user")) {
        setPurchaseError(errorMsg)
      }
    } finally {
      setIsPurchasing(false)
    }
  }

  const handlePresentNative = async () => {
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

  if (!isOpen) return null

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto p-4 sm:p-6 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="my-auto mx-auto w-full max-w-4xl ink-frame tex-surface rounded-sm flex flex-col text-foreground animate-slide-up">
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="ink-stamp inline-flex items-center gap-1.5 bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
                <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{"// FINALIST AI PROTOCOL"}</span>
              </span>
              <RevenueCatBadge label="MADE WITH REVENUECAT" />
            </div>
            <h2
              id="paywall-title"
              className="text-xl sm:text-3xl font-serif font-black tracking-tight leading-tight text-foreground break-words"
            >
              Unlock{" "}
              <span className="italic underline decoration-primary decoration-4 underline-offset-4">
                Autonomous Mastery
              </span>
            </h2>
            <p className="mt-2 font-sans text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Synthesize full multi-chapter subjects, custom multiple-choice question banks,
              and flashcards instantly using state-of-the-art cognitive engineering models.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close paywall modal"
            title="Close paywall modal (Esc)"
            className={`ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${FOCUS_CLASS}`}
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>ESC</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 flex flex-col gap-6">
          {/* Entitlement Banner if already unlocked */}
          {hasAiEntitlement && (
            <div className="p-4 border-2 border-status-success border-l-4 bg-card rounded-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-[200px] flex-1">
                <ShieldCheck className="w-5 h-5 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-left min-w-0">
                  <p className="font-mono text-xs font-bold text-status-success uppercase tracking-[0.12em]">
                    FINALIST AI PASS ACTIVE
                  </p>
                  <p className="font-sans text-xs text-foreground mt-0.5 leading-relaxed">
                    Your account has unlimited access to AI generation and analysis engines.
                  </p>
                </div>
              </div>
              {customerInfo?.managementURL && (
                <button
                  type="button"
                  onClick={() => openCustomerCenter()}
                  className={`ink-btn bg-status-success text-status-success-foreground px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase rounded-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${FOCUS_CLASS}`}
                >
                  <span>MANAGE SUBSCRIPTION</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Error Feedback */}
          {purchaseError && (
            <div
              role="alert"
              className="p-3 border-2 border-status-danger border-l-4 bg-card text-status-danger text-xs font-mono font-semibold rounded-sm flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 break-words">{purchaseError}</span>
            </div>
          )}

          {/* Success Feedback */}
          {purchaseSuccess && (
            <div
              role="status"
              aria-live="polite"
              className="p-3 border-2 border-status-success border-l-4 bg-card text-status-success text-xs font-mono font-semibold rounded-sm flex items-start gap-2"
            >
              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 break-words">
                Entitlement updated! Finalist AI is now active on your account.
              </span>
            </div>
          )}

          {/* Plan Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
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
                  className={`relative flex flex-col justify-between p-5 pt-6 rounded-sm transition-colors cursor-pointer ${FOCUS_CLASS} ${
                    isSelected
                      ? "ink-frame-sm bg-card border-t-4 border-t-primary"
                      : "border-2 border-frame/50 bg-surface-deep hover:border-frame hover:bg-card"
                  }`}
                >
                  {/* Badge if available */}
                  {plan.badge && (
                    <div
                      className={`ink-stamp absolute -top-3 left-4 px-2.5 py-0.5 text-[10px] leading-none rounded-sm whitespace-nowrap ${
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
                      <span className="font-serif text-lg font-bold tracking-tight text-foreground leading-tight">
                        {plan.title}
                      </span>
                      {isPopular && (
                        <Crown className="w-4 h-4 text-status-warning shrink-0" aria-hidden="true" />
                      )}
                    </div>

                    {isSelected && (
                      <span className="ink-stamp inline-flex items-center gap-1 bg-foreground text-background px-2 py-0.5 text-[9px] leading-none rounded-sm mb-2">
                        <Check className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        <span>SELECTED</span>
                      </span>
                    )}

                    <div className="flex flex-wrap items-baseline gap-1.5 my-3">
                      <span className="font-mono tabular-nums text-3xl font-extrabold text-foreground">
                        {plan.price}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{plan.period}</span>
                    </div>

                    <p className="font-sans text-xs text-muted-foreground mb-4 leading-relaxed">
                      {plan.billingSubtext}
                    </p>

                    <div className="border-t-2 border-frame/25 pt-3 space-y-2">
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-left">
                          <Check
                            className="w-3.5 h-3.5 text-status-success shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span className="font-sans text-xs text-foreground leading-snug">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t-2 border-frame/25">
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
                      className={`w-full py-2.5 px-4 font-mono text-xs font-bold tracking-[0.14em] uppercase rounded-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS_CLASS} ${
                        isSelected
                          ? "ink-btn-primary"
                          : "ink-btn bg-card text-foreground hover:bg-secondary"
                      }`}
                    >
                      {isPlanBusy ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                          <span>PROCESSING...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{plan.id === "lifetime" ? "GET LIFETIME" : "ACTIVATE ACCESS"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          {/* Modal Footer Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t-2 border-frame gap-4 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground font-mono text-[10px] min-w-0">
              <RevenueCatLogo className="w-4 h-4 text-status-danger shrink-0" aria-hidden={true} />
              <span className="break-words">SECURE WEB BILLING VIA REVENUECAT &amp; STRIPE</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePresentNative}
                disabled={isPurchasing}
                aria-busy={isPurchasing}
                className={`py-1.5 min-h-[28px] inline-flex items-center text-foreground hover:text-status-warning underline underline-offset-4 font-mono text-[10px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS_CLASS}`}
              >
                LAUNCH REVENUECAT PAYWALL OVERLAY
              </button>

              {customerInfo?.managementURL && (
                <button
                  type="button"
                  onClick={() => openCustomerCenter()}
                  className={`py-1.5 min-h-[28px] text-status-info hover:underline underline-offset-4 font-mono text-[10px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer inline-flex items-center gap-1 ${FOCUS_CLASS}`}
                >
                  <span>CUSTOMER CENTER</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
