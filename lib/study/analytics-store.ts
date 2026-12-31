import fs from "node:fs"
import path from "node:path"
import {
  StudyEventSchema,
  type StudyBackendInfo,
  type StudyEvent,
} from "./study-types"

export interface StudyQueryFilter {
  subjectId?: string | null
  sinceIso?: string | null
  limit?: number
}

export interface StudyAnalyticsStore {
  getBackendInfo(): StudyBackendInfo
  appendEvents(events: StudyEvent[]): Promise<number>
  listEvents(filter?: StudyQueryFilter): Promise<StudyEvent[]>
}

const MAX_READ_LIMIT = 5000
const KV_LIST_KEY = "finalist:study:events:v1"

// ─── 1. Postgres Adapter (Neon / Supabase / Vercel Postgres via `pg`) ────────

const PG_COLUMNS = [
  "id",
  "participant_id",
  "cohort",
  "subject_id",
  "event_type",
  "ts",
  "duration_ms",
  "score_pct",
  "baseline_score_pct",
  "hake_gain",
  "time_to_mastery_sec",
  "node_index",
  "hints_used",
  "friction_count",
  "mode",
  "study_goal",
  "create_method",
  "achievement_id",
  "is_secret",
  "mean_latency_ms",
  "latency_std_ms",
  "first_touch_latency_ms",
  "hesitation_index",
  "latency_slope_ms",
  "error_rate_pct",
  "option_switch_rate",
  "scaffolding_rate",
  "best_streak",
  "answered_count",
  "learning_rating",
  "usability_rating",
  "motivation_rating",
  "downfall_tags",
  "feedback_note",
  "trigger_reason",
] as const

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS finalist_study_events (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL,
  cohort TEXT NOT NULL CHECK (cohort IN ('A', 'B')),
  subject_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  ts TIMESTAMPTZ NOT NULL,
  duration_ms DOUBLE PRECISION,
  score_pct DOUBLE PRECISION,
  baseline_score_pct DOUBLE PRECISION,
  hake_gain DOUBLE PRECISION,
  time_to_mastery_sec DOUBLE PRECISION,
  node_index INTEGER,
  hints_used INTEGER,
  friction_count INTEGER,
  mode TEXT,
  study_goal TEXT,
  create_method TEXT,
  achievement_id TEXT,
  is_secret BOOLEAN,
  mean_latency_ms DOUBLE PRECISION,
  latency_std_ms DOUBLE PRECISION,
  first_touch_latency_ms DOUBLE PRECISION,
  hesitation_index DOUBLE PRECISION,
  latency_slope_ms DOUBLE PRECISION,
  error_rate_pct DOUBLE PRECISION,
  option_switch_rate DOUBLE PRECISION,
  scaffolding_rate DOUBLE PRECISION,
  best_streak INTEGER,
  answered_count INTEGER,
  learning_rating INTEGER,
  usability_rating INTEGER,
  motivation_rating INTEGER,
  downfall_tags TEXT,
  feedback_note TEXT,
  trigger_reason TEXT
);
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS achievement_id TEXT;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS is_secret BOOLEAN;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS mean_latency_ms DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS latency_std_ms DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS first_touch_latency_ms DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS hesitation_index DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS latency_slope_ms DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS error_rate_pct DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS option_switch_rate DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS scaffolding_rate DOUBLE PRECISION;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS best_streak INTEGER;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS answered_count INTEGER;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS learning_rating INTEGER;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS usability_rating INTEGER;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS motivation_rating INTEGER;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS downfall_tags TEXT;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS feedback_note TEXT;
ALTER TABLE finalist_study_events ADD COLUMN IF NOT EXISTS trigger_reason TEXT;
CREATE INDEX IF NOT EXISTS idx_fse_cohort_ts ON finalist_study_events (cohort, ts DESC);
CREATE INDEX IF NOT EXISTS idx_fse_subject_ts ON finalist_study_events (subject_id, ts DESC);
CREATE INDEX IF NOT EXISTS idx_fse_event_type_ts ON finalist_study_events (event_type, ts DESC);
`

export function resolvePostgresConfig(env: Record<string, string | undefined> = process.env): {
  connectionString: string
  label: string
} | null {
  const candidates: Array<{ url: string | undefined; hint: "neon" | "supabase" | "auto" }> = [
    { url: env.NEON_DATABASE_URL, hint: "neon" },
    { url: env.POSTGRES_URL, hint: "auto" },
    { url: env.DATABASE_URL, hint: "auto" },
    { url: env.POSTGRES_PRISMA_URL, hint: "auto" },
    { url: env.SUPABASE_DB_URL, hint: "supabase" },
    { url: env.SUPABASE_POSTGRES_URL, hint: "supabase" },
    { url: env.POSTGRES_URL_NON_POOLING, hint: "auto" },
  ]
  for (const c of candidates) {
    const url = c.url?.trim()
    if (!url) continue
    const lower = url.toLowerCase()
    const isNeon = c.hint === "neon" || lower.includes("neon.tech") || lower.includes("neon.")
    const isSupabase = c.hint === "supabase" || lower.includes("supabase.")
    return {
      connectionString: url,
      label: isNeon
        ? "NEON POSTGRES LIVE"
        : isSupabase
          ? "SUPABASE POSTGRES LIVE"
          : "POSTGRES LIVE",
    }
  }
  return null
}

function parseDownfallTags(raw: unknown): string[] | undefined {
  if (Array.isArray(raw)) return raw.filter((t): t is string => typeof t === "string")
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.filter((t): t is string => typeof t === "string")
    } catch {
      return undefined
    }
  }
  return undefined
}

function eventToRowValues(ev: StudyEvent): unknown[] {
  return [
    ev.id,
    ev.participantId,
    ev.cohort,
    ev.subjectId,
    ev.eventType,
    ev.ts,
    ev.durationMs ?? null,
    ev.scorePct ?? null,
    ev.baselineScorePct ?? null,
    ev.hakeGain ?? null,
    ev.timeToMasterySec ?? null,
    ev.nodeIndex ?? null,
    ev.hintsUsed ?? null,
    ev.frictionCount ?? null,
    ev.mode ?? null,
    ev.studyGoal ?? null,
    ev.createMethod ?? null,
    ev.achievementId ?? null,
    ev.isSecret ?? null,
    ev.meanLatencyMs ?? null,
    ev.latencyStdMs ?? null,
    ev.firstTouchLatencyMs ?? null,
    ev.hesitationIndex ?? null,
    ev.latencySlopeMs ?? null,
    ev.errorRatePct ?? null,
    ev.optionSwitchRate ?? null,
    ev.scaffoldingRate ?? null,
    ev.bestStreak ?? null,
    ev.answeredCount ?? null,
    ev.learningRating ?? null,
    ev.usabilityRating ?? null,
    ev.motivationRating ?? null,
    ev.downfallTags && ev.downfallTags.length > 0 ? JSON.stringify(ev.downfallTags) : null,
    ev.feedbackNote ?? null,
    ev.triggerReason ?? null,
  ]
}

type PgPoolLike = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>
}

let pgPoolPromise: Promise<PgPoolLike> | null = null
let pgSchemaInitialized = false

async function getPgPool(connectionString: string): Promise<PgPoolLike> {
  if (!pgPoolPromise) {
    pgPoolPromise = import("pg").then((mod) => {
      const PoolCtor = mod.Pool ?? (mod.default as { Pool?: new (cfg: unknown) => PgPoolLike } | undefined)?.Pool
      if (!PoolCtor) {
        throw new Error("pg Pool constructor unavailable")
      }
      const isLocal =
        connectionString.includes("localhost") || connectionString.includes("127.0.0.1")
      return new PoolCtor({
        connectionString,
        max: 2,
        connectionTimeoutMillis: 8_000,
        idleTimeoutMillis: 10_000,
        ssl: isLocal ? false : { rejectUnauthorized: false },
      })
    })
  }
  const pool = await pgPoolPromise
  if (!pgSchemaInitialized) {
    await pool.query(CREATE_TABLE_SQL)
    pgSchemaInitialized = true
  }
  return pool
}

function rowToStudyEvent(row: Record<string, unknown>): StudyEvent | null {
  const tsRaw = row.ts instanceof Date ? row.ts.toISOString() : String(row.ts ?? "")
  const parsed = StudyEventSchema.safeParse({
    id: row.id,
    participantId: row.participant_id,
    cohort: row.cohort,
    subjectId: row.subject_id,
    eventType: row.event_type,
    ts: tsRaw,
    durationMs: row.duration_ms ?? undefined,
    scorePct: row.score_pct ?? undefined,
    baselineScorePct: row.baseline_score_pct ?? undefined,
    hakeGain: row.hake_gain ?? undefined,
    timeToMasterySec: row.time_to_mastery_sec ?? undefined,
    nodeIndex: row.node_index ?? undefined,
    hintsUsed: row.hints_used ?? undefined,
    frictionCount: row.friction_count ?? undefined,
    mode: row.mode ?? undefined,
    studyGoal: row.study_goal ?? undefined,
    createMethod: row.create_method ?? undefined,
    achievementId: row.achievement_id ?? undefined,
    isSecret: row.is_secret === null || row.is_secret === undefined ? undefined : Boolean(row.is_secret),
    meanLatencyMs: row.mean_latency_ms ?? undefined,
    latencyStdMs: row.latency_std_ms ?? undefined,
    firstTouchLatencyMs: row.first_touch_latency_ms ?? undefined,
    hesitationIndex: row.hesitation_index ?? undefined,
    latencySlopeMs: row.latency_slope_ms ?? undefined,
    errorRatePct: row.error_rate_pct ?? undefined,
    optionSwitchRate: row.option_switch_rate ?? undefined,
    scaffoldingRate: row.scaffolding_rate ?? undefined,
    bestStreak: row.best_streak ?? undefined,
    answeredCount: row.answered_count ?? undefined,
    learningRating: row.learning_rating ?? undefined,
    usabilityRating: row.usability_rating ?? undefined,
    motivationRating: row.motivation_rating ?? undefined,
    downfallTags: parseDownfallTags(row.downfall_tags),
    feedbackNote: row.feedback_note ?? undefined,
    triggerReason: row.trigger_reason ?? undefined,
  })
  return parsed.success ? parsed.data : null
}

function createPostgresStore(connectionString: string, label = "POSTGRES LIVE"): StudyAnalyticsStore {
  return {
    getBackendInfo: () => ({
      backend: "postgres",
      durable: true,
      label,
    }),
    async appendEvents(events) {
      if (events.length === 0) return 0
      const pool = await getPgPool(connectionString)
      const colCount = PG_COLUMNS.length
      const values: unknown[] = []
      const tuples = events.map((ev, rowIdx) => {
        const rowVals = eventToRowValues(ev)
        values.push(...rowVals)
        const base = rowIdx * colCount
        return `(${rowVals.map((_, cIdx) => `$${base + cIdx + 1}`).join(",")})`
      })
      const insertSql = `
        INSERT INTO finalist_study_events (${PG_COLUMNS.join(",")})
        VALUES ${tuples.join(",")}
        ON CONFLICT (id) DO NOTHING
      `
      await pool.query(insertSql, values)
      return events.length
    },
    async listEvents(filter = {}) {
      const pool = await getPgPool(connectionString)
      const conds: string[] = []
      const params: unknown[] = []
      if (filter.subjectId && filter.subjectId !== "all") {
        params.push(filter.subjectId)
        conds.push(`subject_id = $${params.length}`)
      }
      if (filter.sinceIso) {
        params.push(filter.sinceIso)
        conds.push(`ts >= $${params.length}`)
      }
      const limit = Math.min(MAX_READ_LIMIT, Math.max(1, filter.limit ?? MAX_READ_LIMIT))
      params.push(limit)
      const where = conds.length > 0 ? `WHERE ${conds.join(" AND ")}` : ""
      const res = await pool.query(
        `SELECT * FROM finalist_study_events ${where} ORDER BY ts ASC LIMIT $${params.length}`,
        params
      )
      return res.rows.map(rowToStudyEvent).filter((e): e is StudyEvent => e !== null)
    },
  }
}

// ─── 2. Turso HTTP Pipeline Adapter ──────────────────────────────────────────

let tursoSchemaReady = false

function tursoArg(val: string | number | boolean | null | undefined) {
  if (val === null || val === undefined) return { type: "null" }
  if (typeof val === "boolean") return { type: "integer", value: val ? "1" : "0" }
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? { type: "integer", value: String(val) }
      : { type: "float", value: val }
  }
  return { type: "text", value: val }
}

const TURSO_NUM_COLS = new Set([
  "duration_ms",
  "score_pct",
  "baseline_score_pct",
  "hake_gain",
  "time_to_mastery_sec",
  "node_index",
  "hints_used",
  "friction_count",
  "mean_latency_ms",
  "latency_std_ms",
  "first_touch_latency_ms",
  "hesitation_index",
  "latency_slope_ms",
  "error_rate_pct",
  "option_switch_rate",
  "scaffolding_rate",
  "best_streak",
  "answered_count",
  "learning_rating",
  "usability_rating",
  "motivation_rating",
])

function createTursoStore(dbUrl: string, authToken: string): StudyAnalyticsStore {
  const endpoint = `${dbUrl.replace(/^libsql:\/\//, "https://").replace(/\/$/, "")}/v2/pipeline`

  async function execPipeline(requests: Array<Record<string, unknown>>) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requests }),
      cache: "no-store",
    })
    if (!res.ok) throw new Error(`Turso HTTP ${res.status}`)
    return (await res.json()) as {
      results?: Array<{ response?: { result?: { cols?: Array<{ name: string }>; rows?: Array<Array<{ value?: unknown }>> } } }>
    }
  }

  async function ensureSchema() {
    if (tursoSchemaReady) return
    await execPipeline([
      {
        type: "execute",
        stmt: {
          sql: `CREATE TABLE IF NOT EXISTS finalist_study_events (
            id TEXT PRIMARY KEY,
            participant_id TEXT NOT NULL,
            cohort TEXT NOT NULL,
            subject_id TEXT NOT NULL,
            event_type TEXT NOT NULL,
            ts TEXT NOT NULL,
            duration_ms REAL, score_pct REAL, baseline_score_pct REAL, hake_gain REAL,
            time_to_mastery_sec REAL, node_index INTEGER, hints_used INTEGER, friction_count INTEGER,
            mode TEXT, study_goal TEXT, create_method TEXT, achievement_id TEXT, is_secret INTEGER,
            mean_latency_ms REAL, latency_std_ms REAL, first_touch_latency_ms REAL,
            hesitation_index REAL, latency_slope_ms REAL, error_rate_pct REAL,
            option_switch_rate REAL, scaffolding_rate REAL, best_streak INTEGER, answered_count INTEGER,
            learning_rating INTEGER, usability_rating INTEGER, motivation_rating INTEGER,
            downfall_tags TEXT, feedback_note TEXT, trigger_reason TEXT
          )`,
        },
      },
      { type: "close" },
    ])
    tursoSchemaReady = true
  }

  return {
    getBackendInfo: () => ({
      backend: "turso",
      durable: true,
      label: "TURSO LIVE",
    }),
    async appendEvents(events) {
      if (events.length === 0) return 0
      await ensureSchema()
      const placeholders = PG_COLUMNS.map(() => "?").join(",")
      const stmts = events.map((ev) => ({
        type: "execute",
        stmt: {
          sql: `INSERT OR IGNORE INTO finalist_study_events (${PG_COLUMNS.join(",")}) VALUES (${placeholders})`,
          args: eventToRowValues(ev).map((v) =>
            tursoArg(v as string | number | boolean | null | undefined)
          ),
        },
      }))
      stmts.push({ type: "close" } as never)
      await execPipeline(stmts)
      return events.length
    },
    async listEvents(filter = {}) {
      await ensureSchema()
      const conds: string[] = []
      const args: Array<Record<string, unknown>> = []
      if (filter.subjectId && filter.subjectId !== "all") {
        conds.push("subject_id = ?")
        args.push(tursoArg(filter.subjectId))
      }
      if (filter.sinceIso) {
        conds.push("ts >= ?")
        args.push(tursoArg(filter.sinceIso))
      }
      const limit = Math.min(MAX_READ_LIMIT, Math.max(1, filter.limit ?? MAX_READ_LIMIT))
      args.push(tursoArg(limit))
      const where = conds.length > 0 ? `WHERE ${conds.join(" AND ")}` : ""
      const data = await execPipeline([
        {
          type: "execute",
          stmt: { sql: `SELECT * FROM finalist_study_events ${where} ORDER BY ts ASC LIMIT ?`, args },
        },
        { type: "close" },
      ])
      const result = data.results?.[0]?.response?.result
      const cols = result?.cols ?? []
      const rows = result?.rows ?? []
      return rows
        .map((cells) => {
          const obj: Record<string, unknown> = {}
          cols.forEach((c, idx) => {
            const v = cells[idx]?.value
            if (v !== undefined) {
              if (c.name === "is_secret") {
                obj[c.name] = v === 1 || v === "1" || v === true
              } else {
                obj[c.name] = TURSO_NUM_COLS.has(c.name) ? Number(v) : v
              }
            }
          })
          return rowToStudyEvent(obj)
        })
        .filter((e): e is StudyEvent => e !== null)
    },
  }
}

// ─── 3. Upstash / Vercel KV REST Adapter ─────────────────────────────────────

function createKvStore(restUrl: string, restToken: string): StudyAnalyticsStore {
  const base = restUrl.replace(/\/$/, "")

  async function cmd(parts: Array<string | number>) {
    const res = await fetch(base, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parts),
      cache: "no-store",
    })
    if (!res.ok) throw new Error(`KV HTTP ${res.status}`)
    return (await res.json()) as { result?: unknown }
  }

  return {
    getBackendInfo: () => ({
      backend: "upstash-kv",
      durable: true,
      label: "KV LIVE",
    }),
    async appendEvents(events) {
      if (events.length === 0) return 0
      const serialized = events.map((ev) => JSON.stringify(ev))
      await cmd(["LPUSH", KV_LIST_KEY, ...serialized])
      await cmd(["LTRIM", KV_LIST_KEY, 0, MAX_READ_LIMIT - 1])
      return events.length
    },
    async listEvents(filter = {}) {
      const data = await cmd(["LRANGE", KV_LIST_KEY, 0, MAX_READ_LIMIT - 1])
      const raw = Array.isArray(data.result) ? data.result : []
      const events: StudyEvent[] = []
      for (const item of raw) {
        if (typeof item !== "string") continue
        try {
          const parsed = StudyEventSchema.safeParse(JSON.parse(item))
          if (parsed.success) events.push(parsed.data)
        } catch {
          // ignore malformed line
        }
      }
      return applyInMemoryFilter(events, filter)
    },
  }
}

// ─── 4. Local NDJSON Fallback Store (Zero-Config Immediate Persistence) ─────

function resolveLocalNdjsonPath(customDir?: string): string {
  const baseDir =
    customDir ||
    process.env.STUDY_DATA_DIR ||
    (process.env.VERCEL
      ? path.join("/tmp", "finalist-study-analytics")
      : path.join(process.cwd(), ".study-analytics"))
  return path.join(baseDir, "events.ndjson")
}

function applyInMemoryFilter(events: StudyEvent[], filter: StudyQueryFilter = {}): StudyEvent[] {
  const byId = new Map<string, StudyEvent>()
  for (const ev of events) {
    if (filter.subjectId && filter.subjectId !== "all" && ev.subjectId !== filter.subjectId) {
      continue
    }
    if (filter.sinceIso && ev.ts < filter.sinceIso) {
      continue
    }
    if (!byId.has(ev.id)) {
      byId.set(ev.id, ev)
    }
  }
  const sorted = Array.from(byId.values()).sort((a, b) => a.ts.localeCompare(b.ts))
  const limit = Math.min(MAX_READ_LIMIT, Math.max(1, filter.limit ?? MAX_READ_LIMIT))
  return sorted.slice(-limit)
}

export function createLocalNdjsonStore(customDir?: string): StudyAnalyticsStore {
  const filePath = resolveLocalNdjsonPath(customDir)

  function readAll(): StudyEvent[] {
    try {
      if (!fs.existsSync(filePath)) return []
      const raw = fs.readFileSync(filePath, "utf8")
      const out: StudyEvent[] = []
      for (const line of raw.split("\n")) {
        const trimmed = line.trim()
        if (!trimmed) continue
        try {
          const parsed = StudyEventSchema.safeParse(JSON.parse(trimmed))
          if (parsed.success) out.push(parsed.data)
        } catch {
          // skip corrupt line
        }
      }
      return out
    } catch {
      return []
    }
  }

  return {
    getBackendInfo: () => ({
      backend: "local-ndjson",
      durable: false,
      label: "LOCAL BUFFER — READY FOR POSTGRES",
    }),
    async appendEvents(events) {
      if (events.length === 0) return 0
      const dir = path.dirname(filePath)
      fs.mkdirSync(dir, { recursive: true })
      const chunk = events.map((ev) => JSON.stringify(ev)).join("\n") + "\n"
      fs.appendFileSync(filePath, chunk, "utf8")
      return events.length
    },
    async listEvents(filter = {}) {
      return applyInMemoryFilter(readAll(), filter)
    },
  }
}

export function getStudyAnalyticsStore(): StudyAnalyticsStore {
  const pg = resolvePostgresConfig()
  if (pg) return createPostgresStore(pg.connectionString, pg.label)

  const tursoUrl = process.env.TURSO_DATABASE_URL
  const tursoToken = process.env.TURSO_AUTH_TOKEN
  if (tursoUrl && tursoToken) return createTursoStore(tursoUrl, tursoToken)

  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (kvUrl && kvToken) return createKvStore(kvUrl, kvToken)

  return createLocalNdjsonStore()
}
