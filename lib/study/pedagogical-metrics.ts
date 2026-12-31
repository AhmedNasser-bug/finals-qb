import type { StudyCohort, StudyEvent } from "./study-types"

export interface CohortMetrics {
  cohort: StudyCohort
  participants: number
  sessions: number
  completedRuns: number
  progressCount: number
  progressRatePct: number
  medianTimeToFirstDrillMs: number | null
  subjectCreatesStarted: number
  subjectCreateCompletionRatePct: number | null
  medianSubjectCreateMs: number | null
  meanBaselineScorePct: number | null
  meanLatestScorePct: number | null
  meanHakeGain: number | null
  medianTimeToMasterySec: number | null
  recordMasterySec: number | null
  milestonesUnlockedPerUser: number
  frictionEventsPer100Sessions: number
}

export interface SubjectBenchmarkRow {
  subjectId: string
  participants: number
  learnersProgressed: number
  recordMasterySec: number | null
  medianTimeToMasterySec: number | null
  meanHakeGain: number | null
  completedRuns: number
}

export interface AchievementEffectivenessMetrics {
  totalUnlocks: number
  secretUnlocks: number
  galleryOpens: number
  uniqueUnlockers: number
  unlockParticipationRatePct: number
  continuationRateAfterUnlockPct: number | null
  baselineContinuationRatePct: number | null
  meanRunsWithUnlock: number | null
  meanRunsWithoutUnlock: number | null
  medianTimeToFirstUnlockSec: number | null
}

export interface CognitiveTelemetrySummary {
  samples: number
  meanLatencyMs: number | null
  meanLatencyStdMs: number | null
  meanFirstTouchMs: number | null
  meanHesitationIndex: number | null
  meanLatencySlopeMs: number | null
  meanErrorRatePct: number | null
  meanOptionSwitchRate: number | null
  meanScaffoldingRate: number | null
  meanBestStreak: number | null
}

export interface StudyFeedbackSummary {
  responses: number
  meanLearningRating: number | null
  meanUsabilityRating: number | null
  meanMotivationRating: number | null
  downfallCounts: Record<string, number>
  recentNotes: Array<{
    ts: string
    subjectId: string
    note: string
    learningRating?: number
  }>
}

export interface PedagogicalStudySummary {
  generatedAt: string
  subjectFilter: string | null
  totalEvents: number
  totalParticipants: number
  participantsWithProgress: number
  progressRatePct: number
  recordMasterySec: number | null
  cohorts: Record<StudyCohort, CohortMetrics>
  deltas: {
    timeToFirstDrillDeltaPct: number | null
    hakeGainDelta: number | null
    progressRateDeltaPct: number
    cohensD: number | null
  }
  achievements: AchievementEffectivenessMetrics
  cognitive: CognitiveTelemetrySummary
  feedback: StudyFeedbackSummary
  subjectRecords: SubjectBenchmarkRow[]
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : Math.round(sorted[mid])
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((s, n) => s + n, 0) / values.length
}

function round(val: number | null, digits = 2): number | null {
  if (val === null || !Number.isFinite(val)) return null
  const f = Math.pow(10, digits)
  return Math.round(val * f) / f
}

export function computeHakeGain(prePct: number, postPct: number): number | null {
  if (prePct >= 100) return postPct >= 100 ? 0 : null
  const gain = (postPct - prePct) / (100 - prePct)
  return round(Math.max(-5, Math.min(1, gain)), 3)
}

function computeCohensD(sampleA: number[], sampleB: number[]): number | null {
  if (sampleA.length < 2 || sampleB.length < 2) return null
  const mA = mean(sampleA)!
  const mB = mean(sampleB)!
  const vA = sampleA.reduce((s, x) => s + Math.pow(x - mA, 2), 0) / (sampleA.length - 1)
  const vB = sampleB.reduce((s, x) => s + Math.pow(x - mB, 2), 0) / (sampleB.length - 1)
  const pooledVar =
    ((sampleA.length - 1) * vA + (sampleB.length - 1) * vB) /
    (sampleA.length + sampleB.length - 2)
  if (pooledVar <= 0) return null
  return round((mB - mA) / Math.sqrt(pooledVar), 3)
}

export function deduplicateStudyEvents(events: StudyEvent[]): StudyEvent[] {
  const byId = new Map<string, StudyEvent>()
  for (const ev of events) {
    if (!byId.has(ev.id)) {
      byId.set(ev.id, ev)
    }
  }
  return Array.from(byId.values()).sort((a, b) => a.ts.localeCompare(b.ts))
}

interface ParticipantRollup {
  participantId: string
  cohort: StudyCohort
  firstSeenMs: number | null
  runScores: Array<{ tsMs: number; scorePct: number }>
  milestones: number
  firstDrillMs: number[]
  subjectCreateMs: number[]
  masterySec: number | null
  explicitHakeGains: number[]
}

function summarizeCohort(
  cohort: StudyCohort,
  events: StudyEvent[]
): { metrics: CohortMetrics; latestScores: number[] } {
  const filtered = events.filter((e) => e.cohort === cohort)
  const byParticipant = new Map<string, ParticipantRollup>()
  let sessions = 0
  let completedRuns = 0
  let subjectCreates = 0
  let frictionTotal = 0

  for (const ev of filtered) {
    const tsMs = Date.parse(ev.ts)
    const validTs = Number.isFinite(tsMs) ? tsMs : null
    let p = byParticipant.get(ev.participantId)
    if (!p) {
      p = {
        participantId: ev.participantId,
        cohort,
        firstSeenMs: validTs,
        runScores: [],
        milestones: 0,
        firstDrillMs: [],
        subjectCreateMs: [],
        masterySec: null,
        explicitHakeGains: [],
      }
      byParticipant.set(ev.participantId, p)
    } else if (validTs !== null && (p.firstSeenMs === null || validTs < p.firstSeenMs)) {
      p.firstSeenMs = validTs
    }

    switch (ev.eventType) {
      case "session_landed":
        sessions += 1
        break
      case "first_drill_started":
        if (typeof ev.durationMs === "number") p.firstDrillMs.push(ev.durationMs)
        break
      case "subject_created":
        subjectCreates += 1
        if (typeof ev.durationMs === "number") p.subjectCreateMs.push(ev.durationMs)
        break
      case "milestone_unlocked":
        p.milestones += 1
        break
      case "ux_friction":
        frictionTotal += ev.frictionCount ?? 1
        break
      case "run_completed":
        completedRuns += 1
        if (typeof ev.scorePct === "number" && validTs !== null) {
          p.runScores.push({ tsMs: validTs, scorePct: ev.scorePct })
        }
        if (typeof ev.hakeGain === "number") {
          p.explicitHakeGains.push(ev.hakeGain)
        }
        if (typeof ev.timeToMasterySec === "number") {
          p.masterySec =
            p.masterySec === null
              ? ev.timeToMasterySec
              : Math.min(p.masterySec, ev.timeToMasterySec)
        }
        break
    }
  }

  const participants = byParticipant.size
  const firstDrillAll: number[] = []
  const subjectCreateAll: number[] = []
  const baselines: number[] = []
  const latestScores: number[] = []
  const hakeGains: number[] = []
  const masterySecs: number[] = []
  let progressCount = 0
  let totalMilestones = 0

  for (const p of byParticipant.values()) {
    totalMilestones += p.milestones
    firstDrillAll.push(...p.firstDrillMs)
    subjectCreateAll.push(...p.subjectCreateMs)

    const sortedRuns = [...p.runScores].sort((a, b) => a.tsMs - b.tsMs)
    if (sortedRuns.length > 0) {
      const first = sortedRuns[0]
      const last = sortedRuns[sortedRuns.length - 1]
      baselines.push(first.scorePct)
      latestScores.push(last.scorePct)

      if (sortedRuns.length >= 2) {
        const computed = computeHakeGain(first.scorePct, last.scorePct)
        if (computed !== null) hakeGains.push(computed)
        if (last.scorePct > first.scorePct || p.milestones > 0) {
          progressCount += 1
        }
      } else if (last.scorePct >= 80 || p.milestones > 0) {
        progressCount += 1
      }

      const masteryRun = sortedRuns.find((r) => r.scorePct >= 80)
      if (masteryRun && p.masterySec === null) {
        const startMs = p.firstSeenMs ?? first.tsMs
        if (masteryRun.tsMs > startMs) {
          const elapsedSec = Math.round((masteryRun.tsMs - startMs) / 1000)
          if (elapsedSec > 0 && elapsedSec <= 604_800) {
            p.masterySec = elapsedSec
          }
        }
      }
    } else if (p.milestones > 0) {
      progressCount += 1
    }

    if (p.explicitHakeGains.length > 0 && sortedRuns.length < 2) {
      hakeGains.push(...p.explicitHakeGains)
    }

    if (p.masterySec !== null) {
      masterySecs.push(p.masterySec)
    }
  }

  const effectiveSessions = Math.max(sessions, participants)
  const metrics: CohortMetrics = {
    cohort,
    participants,
    sessions: effectiveSessions,
    completedRuns,
    progressCount,
    progressRatePct: participants > 0 ? Math.round((progressCount / participants) * 100) : 0,
    medianTimeToFirstDrillMs: median(firstDrillAll),
    subjectCreatesStarted: subjectCreates,
    subjectCreateCompletionRatePct:
      participants > 0 ? Math.min(100, Math.round((subjectCreates / participants) * 100)) : null,
    medianSubjectCreateMs: median(subjectCreateAll),
    meanBaselineScorePct: round(mean(baselines), 1),
    meanLatestScorePct: round(mean(latestScores), 1),
    meanHakeGain: round(mean(hakeGains), 3),
    medianTimeToMasterySec: median(masterySecs),
    recordMasterySec: masterySecs.length > 0 ? Math.round(Math.min(...masterySecs)) : null,
    milestonesUnlockedPerUser:
      participants > 0 ? Math.round((totalMilestones / participants) * 100) / 100 : 0,
    frictionEventsPer100Sessions:
      effectiveSessions > 0 ? Math.round((frictionTotal / effectiveSessions) * 100) : 0,
  }

  return { metrics, latestScores }
}

function buildSubjectRecords(events: StudyEvent[]): SubjectBenchmarkRow[] {
  const bySubject = new Map<string, StudyEvent[]>()
  for (const ev of events) {
    const list = bySubject.get(ev.subjectId) ?? []
    list.push(ev)
    bySubject.set(ev.subjectId, list)
  }

  const rows: SubjectBenchmarkRow[] = []
  for (const [subjectId, subEvents] of bySubject.entries()) {
    const a = summarizeCohort("A", subEvents).metrics
    const b = summarizeCohort("B", subEvents).metrics
    const participants = a.participants + b.participants
    const learnersProgressed = a.progressCount + b.progressCount
    const completedRuns = a.completedRuns + b.completedRuns
    const records = [a.recordMasterySec, b.recordMasterySec].filter(
      (n): n is number => n !== null
    )
    const medians = [a.medianTimeToMasterySec, b.medianTimeToMasterySec].filter(
      (n): n is number => n !== null
    )
    const gains = [a.meanHakeGain, b.meanHakeGain].filter((n): n is number => n !== null)

    rows.push({
      subjectId,
      participants,
      learnersProgressed,
      recordMasterySec: records.length > 0 ? Math.min(...records) : null,
      medianTimeToMasterySec: median(medians),
      meanHakeGain: round(mean(gains), 3),
      completedRuns,
    })
  }

  return rows.sort((x, y) => {
    if (y.learnersProgressed !== x.learnersProgressed) {
      return y.learnersProgressed - x.learnersProgressed
    }
    return y.completedRuns - x.completedRuns
  })
}

function summarizeAchievementEffectiveness(
  events: StudyEvent[],
  totalParticipants: number
): AchievementEffectivenessMetrics {
  let totalUnlocks = 0
  let secretUnlocks = 0
  let galleryOpens = 0

  interface AchievementParticipant {
    firstSeenMs: number | null
    unlockTimesMs: number[]
    runTimesMs: number[]
    drillTimesMs: number[]
  }

  const byParticipant = new Map<string, AchievementParticipant>()

  for (const ev of events) {
    const tsMs = Date.parse(ev.ts)
    const validTs = Number.isFinite(tsMs) ? tsMs : null
    let p = byParticipant.get(ev.participantId)
    if (!p) {
      p = {
        firstSeenMs: validTs,
        unlockTimesMs: [],
        runTimesMs: [],
        drillTimesMs: [],
      }
      byParticipant.set(ev.participantId, p)
    } else if (validTs !== null && (p.firstSeenMs === null || validTs < p.firstSeenMs)) {
      p.firstSeenMs = validTs
    }

    if (ev.eventType === "achievement_unlocked") {
      totalUnlocks += 1
      if (ev.isSecret) secretUnlocks += 1
      if (validTs !== null) p.unlockTimesMs.push(validTs)
    } else if (ev.eventType === "achievement_gallery_opened") {
      galleryOpens += 1
    } else if (ev.eventType === "run_completed" && validTs !== null) {
      p.runTimesMs.push(validTs)
    } else if (ev.eventType === "first_drill_started" && validTs !== null) {
      p.drillTimesMs.push(validTs)
    }
  }

  let uniqueUnlockers = 0
  let continuedAfterUnlock = 0
  let baselineEligible = 0
  let baselineContinued = 0
  const runsWithUnlock: number[] = []
  const runsWithoutUnlock: number[] = []
  const timesToFirstUnlockSec: number[] = []

  for (const p of byParticipant.values()) {
    if (p.unlockTimesMs.length > 0) {
      uniqueUnlockers += 1
      runsWithUnlock.push(p.runTimesMs.length)

      const firstUnlockMs = Math.min(...p.unlockTimesMs)
      const hasSubsequentActivity =
        p.runTimesMs.some((t) => t > firstUnlockMs) ||
        p.drillTimesMs.some((t) => t > firstUnlockMs)
      if (hasSubsequentActivity) continuedAfterUnlock += 1

      if (p.firstSeenMs !== null && firstUnlockMs >= p.firstSeenMs) {
        const elapsedSec = Math.round((firstUnlockMs - p.firstSeenMs) / 1000)
        if (elapsedSec <= 604_800) {
          timesToFirstUnlockSec.push(elapsedSec)
        }
      }
    } else {
      runsWithoutUnlock.push(p.runTimesMs.length)
      if (p.runTimesMs.length >= 1) {
        baselineEligible += 1
        if (p.runTimesMs.length >= 2) baselineContinued += 1
      }
    }
  }

  return {
    totalUnlocks,
    secretUnlocks,
    galleryOpens,
    uniqueUnlockers,
    unlockParticipationRatePct:
      totalParticipants > 0
        ? Math.min(100, Math.round((uniqueUnlockers / totalParticipants) * 100))
        : 0,
    continuationRateAfterUnlockPct:
      uniqueUnlockers > 0
        ? Math.round((continuedAfterUnlock / uniqueUnlockers) * 100)
        : null,
    baselineContinuationRatePct:
      baselineEligible > 0
        ? Math.round((baselineContinued / baselineEligible) * 100)
        : null,
    meanRunsWithUnlock: round(mean(runsWithUnlock), 2),
    meanRunsWithoutUnlock: round(mean(runsWithoutUnlock), 2),
    medianTimeToFirstUnlockSec: median(timesToFirstUnlockSec),
  }
}

function summarizeCognitiveTelemetry(events: StudyEvent[]): CognitiveTelemetrySummary {
  const meanLat: number[] = []
  const stdLat: number[] = []
  const firstTouch: number[] = []
  const chi: number[] = []
  const slope: number[] = []
  const errRate: number[] = []
  const switches: number[] = []
  const scaffold: number[] = []
  const streaks: number[] = []

  for (const ev of events) {
    if (ev.eventType !== "run_completed") continue
    if (typeof ev.meanLatencyMs === "number") meanLat.push(ev.meanLatencyMs)
    if (typeof ev.latencyStdMs === "number") stdLat.push(ev.latencyStdMs)
    if (typeof ev.firstTouchLatencyMs === "number") firstTouch.push(ev.firstTouchLatencyMs)
    if (typeof ev.hesitationIndex === "number") chi.push(ev.hesitationIndex)
    if (typeof ev.latencySlopeMs === "number") slope.push(ev.latencySlopeMs)
    if (typeof ev.errorRatePct === "number") errRate.push(ev.errorRatePct)
    if (typeof ev.optionSwitchRate === "number") switches.push(ev.optionSwitchRate)
    if (typeof ev.scaffoldingRate === "number") scaffold.push(ev.scaffoldingRate)
    if (typeof ev.bestStreak === "number") streaks.push(ev.bestStreak)
  }

  return {
    samples: Math.max(meanLat.length, chi.length, errRate.length),
    meanLatencyMs: round(mean(meanLat), 0),
    meanLatencyStdMs: round(mean(stdLat), 0),
    meanFirstTouchMs: round(mean(firstTouch), 0),
    meanHesitationIndex: round(mean(chi), 2),
    meanLatencySlopeMs: round(mean(slope), 0),
    meanErrorRatePct: round(mean(errRate), 1),
    meanOptionSwitchRate: round(mean(switches), 2),
    meanScaffoldingRate: round(mean(scaffold), 3),
    meanBestStreak: round(mean(streaks), 1),
  }
}

function summarizeFeedback(events: StudyEvent[]): StudyFeedbackSummary {
  const learning: number[] = []
  const usability: number[] = []
  const motivation: number[] = []
  const downfallCounts: Record<string, number> = {}
  const notes: StudyFeedbackSummary["recentNotes"] = []
  let responses = 0

  for (const ev of events) {
    if (ev.eventType !== "study_feedback") continue
    responses += 1
    if (typeof ev.learningRating === "number") learning.push(ev.learningRating)
    if (typeof ev.usabilityRating === "number") usability.push(ev.usabilityRating)
    if (typeof ev.motivationRating === "number") motivation.push(ev.motivationRating)
    if (Array.isArray(ev.downfallTags)) {
      for (const tag of ev.downfallTags) {
        downfallCounts[tag] = (downfallCounts[tag] ?? 0) + 1
      }
    }
    if (ev.feedbackNote && ev.feedbackNote.trim().length > 0) {
      notes.push({
        ts: ev.ts,
        subjectId: ev.subjectId,
        note: ev.feedbackNote.trim(),
        learningRating: ev.learningRating,
      })
    }
  }

  return {
    responses,
    meanLearningRating: round(mean(learning), 2),
    meanUsabilityRating: round(mean(usability), 2),
    meanMotivationRating: round(mean(motivation), 2),
    downfallCounts,
    recentNotes: notes.slice(-10).reverse(),
  }
}

export function computePedagogicalSummary(
  rawEvents: StudyEvent[],
  options: { subjectId?: string | null } = {}
): PedagogicalStudySummary {
  const deduped = deduplicateStudyEvents(rawEvents)
  const subjectFilter =
    options.subjectId && options.subjectId !== "all" ? options.subjectId : null
  const scoped = subjectFilter
    ? deduped.filter((e) => e.subjectId === subjectFilter)
    : deduped

  const resA = summarizeCohort("A", scoped)
  const resB = summarizeCohort("B", scoped)
  const A = resA.metrics
  const B = resB.metrics

  const totalParticipants = A.participants + B.participants
  const participantsWithProgress = A.progressCount + B.progressCount
  const allRecords = [A.recordMasterySec, B.recordMasterySec].filter(
    (n): n is number => n !== null
  )

  const timeToFirstDrillDeltaPct =
    A.medianTimeToFirstDrillMs !== null &&
    B.medianTimeToFirstDrillMs !== null &&
    A.medianTimeToFirstDrillMs > 0
      ? Math.round(
          ((B.medianTimeToFirstDrillMs - A.medianTimeToFirstDrillMs) /
            A.medianTimeToFirstDrillMs) *
            100
        )
      : null

  const hakeGainDelta =
    A.meanHakeGain !== null && B.meanHakeGain !== null
      ? round(B.meanHakeGain - A.meanHakeGain, 3)
      : null

  return {
    generatedAt: new Date().toISOString(),
    subjectFilter,
    totalEvents: scoped.length,
    totalParticipants,
    participantsWithProgress,
    progressRatePct:
      totalParticipants > 0
        ? Math.round((participantsWithProgress / totalParticipants) * 100)
        : 0,
    recordMasterySec: allRecords.length > 0 ? Math.min(...allRecords) : null,
    cohorts: { A, B },
    deltas: {
      timeToFirstDrillDeltaPct,
      hakeGainDelta,
      progressRateDeltaPct: B.progressRatePct - A.progressRatePct,
      cohensD: computeCohensD(resA.latestScores, resB.latestScores),
    },
    achievements: summarizeAchievementEffectiveness(scoped, totalParticipants),
    cognitive: summarizeCognitiveTelemetry(scoped),
    feedback: summarizeFeedback(scoped),
    subjectRecords: buildSubjectRecords(deduped),
  }
}

export function formatStudyDurationSec(sec: number | null): string {
  if (sec === null || !Number.isFinite(sec)) return "—"
  if (sec < 60) return `${Math.round(sec)}s`
  const mins = Math.floor(sec / 60)
  const rem = Math.round(sec % 60)
  if (mins < 60) return `${mins}m ${String(rem).padStart(2, "0")}s`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h ${mins % 60}m`
}

export function formatStudyLatexTable(summary: PedagogicalStudySummary): string {
  const A = summary.cohorts.A
  const B = summary.cohorts.B
  const C = summary.cognitive
  const F = summary.feedback
  const msToSec = (ms: number | null) => (ms === null ? "--" : `${(ms / 1000).toFixed(1)}s`)
  const fmtNum = (n: number | null, d = 2) => (n === null ? "--" : n.toFixed(d))

  return [
    "% Zero-PII A/B Study Summary — FINALIST",
    "\\begin{table}[htbp]",
    "\\centering",
    "\\caption{Preliminary A/B Usability and Pedagogical Effectiveness Comparison (Control A vs. Guided Roadmap B)}",
    "\\label{tab:finalist-ab-study}",
    "\\begin{tabular}{lcc}",
    "\\hline",
    "\\textbf{Metric} & \\textbf{Control (A)} & \\textbf{Roadmap (B)} \\\\",
    "\\hline",
    `Participants ($n$) & ${A.participants} & ${B.participants} \\\\`,
    `Completed Runs & ${A.completedRuns} & ${B.completedRuns} \\\\`,
    `Learners Making Progress (\\%) & ${A.progressRatePct}\\% & ${B.progressRatePct}\\% \\\\`,
    `Median Time to First Drill & ${msToSec(A.medianTimeToFirstDrillMs)} & ${msToSec(B.medianTimeToFirstDrillMs)} \\\\`,
    `Mean Hake Gain ($\\langle g \\rangle$) & ${fmtNum(A.meanHakeGain, 3)} & ${fmtNum(B.meanHakeGain, 3)} \\\\`,
    `Record Mastery Time ($\\ge 80\\%$) & ${formatStudyDurationSec(A.recordMasterySec)} & ${formatStudyDurationSec(B.recordMasterySec)} \\\\`,
    `Friction Events / 100 Sessions & ${A.frictionEventsPer100Sessions} & ${B.frictionEventsPer100Sessions} \\\\`,
    `Cohen's $d$ (B vs. A) & \\multicolumn{2}{c}{${summary.deltas.cohensD === null ? "--" : summary.deltas.cohensD.toFixed(3)}} \\\\`,
    "\\hline",
    "\\end{tabular}",
    "\\end{table}",
    "",
    "\\begin{table}[htbp]",
    "\\centering",
    "\\caption{Mathematical Cognitive Telemetry Vector and Pilot Feedback Ratings}",
    "\\label{tab:finalist-cognitive-feedback}",
    "\\begin{tabular}{lc}",
    "\\hline",
    "\\textbf{Metric} & \\textbf{Observed Value} \\\\",
    "\\hline",
    `Telemetry Runs ($N$) & ${C.samples} \\\\`,
    `Mean Decision Delay ($\\mu_\\tau$) & ${msToSec(C.meanLatencyMs)} \\\\`,
    `Latency Spread ($\\sigma_\\tau$) & ${msToSec(C.meanLatencyStdMs)} \\\\`,
    `Cognitive Hesitation Index (CHI) & ${fmtNum(C.meanHesitationIndex, 2)} \\\\`,
    `Mean Error Rate (\\%) & ${C.meanErrorRatePct === null ? "--" : `${C.meanErrorRatePct.toFixed(1)}\\%`} \\\\`,
    `Scaffolding Rate ($\\eta$) & ${fmtNum(C.meanScaffoldingRate, 3)} \\\\`,
    `Mean Best Streak ($K_{\\max}$) & ${fmtNum(C.meanBestStreak, 1)} \\\\`,
    `Pilot Feedback Responses ($n$) & ${F.responses} \\\\`,
    `Mean Learning / Nav UX / Motivation (/5) & ${fmtNum(F.meanLearningRating, 1)} / ${fmtNum(F.meanUsabilityRating, 1)} / ${fmtNum(F.meanMotivationRating, 1)} \\\\`,
    "\\hline",
    "\\end{tabular}",
    "\\end{table}",
  ].join("\n")
}

function csvCell(val: unknown): string {
  const s = val === undefined || val === null ? "" : String(val)
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function formatStudyCsv(events: StudyEvent[]): string {
  const header = [
    "id",
    "participantId",
    "cohort",
    "subjectId",
    "eventType",
    "ts",
    "durationMs",
    "scorePct",
    "baselineScorePct",
    "hakeGain",
    "timeToMasterySec",
    "nodeIndex",
    "hintsUsed",
    "frictionCount",
    "mode",
    "studyGoal",
    "createMethod",
    "achievementId",
    "isSecret",
    "meanLatencyMs",
    "latencyStdMs",
    "firstTouchLatencyMs",
    "hesitationIndex",
    "latencySlopeMs",
    "errorRatePct",
    "optionSwitchRate",
    "scaffoldingRate",
    "bestStreak",
    "answeredCount",
    "learningRating",
    "usabilityRating",
    "motivationRating",
    "downfallTags",
    "feedbackNote",
    "triggerReason",
  ]
  const rows = deduplicateStudyEvents(events).map((ev) =>
    header
      .map((k) => {
        const val = (ev as Record<string, unknown>)[k]
        return csvCell(Array.isArray(val) ? val.join("|") : val)
      })
      .join(",")
  )
  return [header.join(","), ...rows].join("\n")
}
