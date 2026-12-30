import { NextRequest, NextResponse } from "next/server"
import { StudyEventBatchSchema } from "@/lib/study/study-types"
import { getStudyAnalyticsStore } from "@/lib/study/analytics-store"
import { logger } from "@/lib/logger"

const MAX_BODY_BYTES = 32_768

export async function POST(request: NextRequest) {
  try {
    const rawText = await request.text()
    if (!rawText || rawText.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Payload missing or exceeds 32KB limit." },
        { status: 400 }
      )
    }

    let body: unknown
    try {
      body = JSON.parse(rawText)
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
    }

    const parsed = StudyEventBatchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid study event batch.", issues: parsed.error.issues.slice(0, 5) },
        { status: 400 }
      )
    }

    const store = getStudyAnalyticsStore()
    const accepted = await store.appendEvents(parsed.data.events)
    const info = store.getBackendInfo()

    return NextResponse.json(
      { ok: true, accepted, backend: info.backend, durable: info.durable },
      { status: 202 }
    )
  } catch (err: unknown) {
    logger.warn("POST /api/study/events failed", { error: String(err) })
    return NextResponse.json(
      { error: "Failed to persist analytics events." },
      { status: 500 }
    )
  }
}
