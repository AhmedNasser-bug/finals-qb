import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Info,
  MousePointerClick,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from "lucide-react"
import type { AuditItem, MetricDetail } from "@/lib/analytics/lighthouse-service"
import type { CognitiveTelemetryEvent } from "@/lib/telemetry/telemetry-types"

export function getScoreStatusMeta(score: number) {
  if (score >= 90) {
    return {
      label: "PASS",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      barClass: "bg-status-success",
      Icon: CheckCircle2,
    }
  }
  if (score >= 50) {
    return {
      label: "AVERAGE",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      barClass: "bg-status-warning",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "FAIL",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    barClass: "bg-status-danger",
    Icon: XCircle,
  }
}

export function getFrictionStatusMeta(index: number) {
  if (index <= 5) {
    return {
      label: "OPTIMAL (≤5%)",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      barClass: "bg-status-success",
      Icon: CheckCircle2,
    }
  }
  if (index <= 25) {
    return {
      label: "FRICTION PRESENT",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      barClass: "bg-status-warning",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "HIGH FRICTION",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    barClass: "bg-status-danger",
    Icon: XCircle,
  }
}

export function getCwvStatusMeta(status: MetricDetail["status"]) {
  if (status === "good") {
    return {
      label: "GOOD",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      Icon: CheckCircle2,
    }
  }
  if (status === "needs-improvement") {
    return {
      label: "NEEDS WORK",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "POOR",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    Icon: XCircle,
  }
}

export function getFcpBadgeMeta(fcpMs: number) {
  if (fcpMs < 1800) {
    return {
      label: "PASS",
      textClass: "text-status-success",
      badgeClass: "bg-status-success text-status-success-foreground border-frame",
      dotClass: "bg-status-success",
      Icon: CheckCircle2,
    }
  }
  if (fcpMs < 3000) {
    return {
      label: "NEEDS WORK",
      textClass: "text-status-warning",
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      dotClass: "bg-status-warning",
      Icon: AlertTriangle,
    }
  }
  return {
    label: "POOR",
    textClass: "text-status-danger",
    badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
    dotClass: "bg-status-danger",
    Icon: XCircle,
  }
}

export function getAuditStatusMeta(status: AuditItem["status"]) {
  if (status === "pass") {
    return {
      iconClass: "text-status-success",
      savingsClass: "bg-status-success text-status-success-foreground border-frame",
      label: "Pass",
      Icon: CheckCircle2,
    }
  }
  if (status === "opportunity") {
    return {
      iconClass: "text-status-warning",
      savingsClass: "bg-status-warning text-status-warning-foreground border-frame",
      label: "Opportunity",
      Icon: AlertTriangle,
    }
  }
  return {
    iconClass: "text-status-info",
    savingsClass: "bg-status-info text-status-info-foreground border-frame",
    label: "Diagnostic",
    Icon: Info,
  }
}

export function getRunAccuracyColor(score: number) {
  if (score >= 80) return "text-status-success"
  if (score >= 60) return "text-status-warning"
  return "text-status-danger"
}

export function getEventTypeMeta(type: CognitiveTelemetryEvent["type"]) {
  if (type === "rage_click") {
    return {
      badgeClass: "bg-status-danger text-status-danger-foreground border-frame",
      Icon: Flame,
    }
  }
  if (type === "dead_click") {
    return {
      badgeClass: "bg-status-warning text-status-warning-foreground border-frame",
      Icon: MousePointerClick,
    }
  }
  if (type === "excessive_scroll") {
    return {
      badgeClass: "bg-status-info text-status-info-foreground border-frame",
      Icon: SlidersHorizontal,
    }
  }
  if (type === "quick_back") {
    return {
      badgeClass: "bg-foreground text-background border-frame",
      Icon: RotateCcw,
    }
  }
  return {
    badgeClass: "bg-primary text-primary-foreground border-frame",
    Icon: Activity,
  }
}
