import { NextRequest, NextResponse } from "next/server"
import { getStudyAnalyticsStore } from "@/lib/study/analytics-store"
import { computePedagogicalSummary } from "@/lib/study/pedagogical-metrics"
import { logger } from "@/lib/logger"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const subjectIdRaw = searchParams.get("subjectId")?.trim()
    const subjectId =
      subjectIdRaw && subjectIdRaw !== "all" && /^[a-zA-Z0-9._-]{1,80}$/.test(subjectIdRaw)
        ? subjectIdRaw
        : null

    const daysRaw = Number(searchParams.get("days"))
    const sinceIso =
      Number.isFinite(daysRaw) && daysRaw > 0 && daysRaw <= 365
        ? new Date(Date.now() - daysRaw * 86_400_000).toISOString()
        : null

    const store = getStudyAnalyticsStore()
    const events = await store.listEvents({ subjectId, sinceIso })
    const summary = computePedagogicalSummary(events, { subjectId })
    const info = store.getBackendInfo()

    const includeEvents = searchParams.get("includeEvents") === "1"

    return NextResponse.json(
      {
        summary,
        backend: info.backend,
        durable: info.durable,
        backendLabel: info.label,
        ...(includeEvents ? { events } : {}),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    )
  } catch (err: unknown) {
    logger.warn("GET /api/study/summary failed", { error: String(err) })
    return NextResponse.json(
      { error: "Failed to compute study summary." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    )
  }
}
