"use client"

import { useState, useMemo } from "react"
import { 
  ArrowLeft, 
  Trophy, 
  Zap, 
  Target, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Trash2, 
  Flame,
  AlertTriangle
} from "lucide-react"

import { useStats } from "@/lib/game/stats-context"
import { StreakAscent } from "./streak-ascent"
import { calculateGrade, gradeBgColor, formatTime, formatLabel } from "@/lib/mold-types"
import { getActiveSubject } from "@/lib/active-subject-store"
import { computeCategoryRecallabilities } from "@/lib/game/recallability"
import { cn } from "@/lib/utils"

interface StatsScreenProps {
  onReturnHome: () => void
}

export function StatsScreen({ onReturnHome }: StatsScreenProps) {
  const {
    dayStreak,
    peakQuestionStreak,
    stats,
    missions,
    milestones,
    resetAllStats,
  } = useStats()

  const [showConfirmReset, setShowConfirmReset] = useState(false)

  const activeSubject = getActiveSubject()

  // Compute category retrievability
  const categoryStats = useMemo(() => {
    if (!activeSubject) return []
    const recallMap = computeCategoryRecallabilities(
      activeSubject.questions,
      activeSubject.id
    )
    const counts: Record<string, number> = {}
    activeSubject.questions.forEach((q) => {
      const cat = q.category || "_general"
      counts[cat] = (counts[cat] || 0) + 1
    })

    return Object.entries(recallMap)
      .map(([cat, retrievabilityPct]) => ({
        category: cat,
        retrievabilityPct,
        totalQuestions: counts[cat] || 0,
      }))
      .sort((a, b) => a.retrievabilityPct - b.retrievabilityPct) // Sort lowest (needs review) first
  }, [activeSubject])

  // Compute Cramming Readiness Index without inventing baseline metrics when data is empty
  const avgScore = stats.averageScore || 0
  const avgRetrievability: number | null = categoryStats.length > 0
    ? Math.round(categoryStats.reduce((acc, c) => acc + c.retrievabilityPct, 0) / categoryStats.length)
    : null

  const cramScore: number | null =
    avgRetrievability !== null
      ? Math.min(
          99,
          Math.max(15, Math.round(avgScore * 0.55 + avgRetrievability * 0.35 + Math.min(10, stats.totalRuns * 2)))
        )
      : stats.totalRuns > 0
        ? Math.min(99, Math.max(15, Math.round(avgScore * 0.85 + Math.min(15, stats.totalRuns * 3))))
        : null

  let cramVerdict = {
    title: "COGNITIVE SPEEDRUN READY",
    badge: "✓ S-TIER CRAMMER",
    badgeColor: "bg-status-success text-status-success-foreground border-frame",
    text: "You'll speedrun this exam while the professor is still handing out papers. Go touch some grass.",
  }

  if (cramScore === null) {
    cramVerdict = {
      title: "BASELINE NOT MEASURED",
      badge: "● NO DATA YET",
      badgeColor: "bg-surface-deep text-foreground border-frame",
      text: "Complete a quiz or flashcard review in an active subject to measure your real readiness score and recallability.",
    }
  } else if (cramScore < 50) {
    cramVerdict = {
      title: "HIGH-RISK PANIC ZONE",
      badge: "! COFFEE OVERDOSE",
      badgeColor: "bg-status-danger text-status-danger-foreground border-frame",
      text: "The exam will humble you. Stop doom-scrolling, chug water, and run a Survival session immediately.",
    }
  } else if (cramScore < 75) {
    cramVerdict = {
      title: "COIN-TOSS PROBABILITY",
      badge: "! BORDERLINE PASS",
      badgeColor: "bg-status-warning text-status-warning-foreground border-frame",
      text: "50% chance of an A, 50% chance of staring blankly at the ceiling on Question 4. Re-drill your critical categories.",
    }
  } else if (cramScore < 90) {
    cramVerdict = {
      title: "SOLID EXAM PASS",
      badge: "● SECURE GRADE",
      badgeColor: "bg-status-info text-status-info-foreground border-frame",
      text: "You're passing comfortably, but that lowest-ranked category below will show up. Quick-drill it once.",
    }
  }

  const avgGrade = calculateGrade(stats.averageScore || 0)

  const handleReset = () => {
    resetAllStats()
    setShowConfirmReset(false)
  }

  return (
    <div className="space-y-8 select-none animate-fade-in pb-16">
      {/* ─── SCREEN HEADER ────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-frame pb-6">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onReturnHome}
            className="ink-btn bg-card text-foreground hover:bg-secondary flex items-center gap-2 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] cursor-pointer mb-3 rounded-sm focus-ring group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
            <span>Return to core</span>
          </button>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-serif font-black tracking-tight text-foreground flex flex-wrap items-center gap-3 leading-[1.05]">
            <span>STUDY STATISTICS</span>
            <span className="ink-stamp bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
              LIVE
            </span>
          </h1>
          <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-muted-foreground mt-1.5">
            REAL-TIME ACADEMIC PROGRESS AND STUDY STATS.
          </p>
        </div>
      </div>

      {/* ─── HUD METRICS GRID STRIP ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Runs Card */}
        <div className="ink-frame-sm p-5 bg-card text-foreground rounded-sm relative">
          <div className="absolute top-4 right-4 text-muted-foreground/60">
            <Trophy className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-bold pr-7">
            QUIZZES COMPLETED
          </p>
          <p className="text-3xl font-mono font-bold tracking-tight text-foreground mt-2 tabular-nums">
            {stats.totalRuns}
          </p>
          <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-foreground bg-status-warning/15 border-2 border-status-warning px-2 py-0.5 rounded-sm w-fit tabular-nums">
            <Flame className="w-3 h-3 text-status-warning shrink-0" aria-hidden="true" />
            <span>DAY STREAK: {dayStreak}</span>
          </div>
        </div>

        {/* Average Score (Accuracy) Card */}
        <div className="ink-frame-sm p-5 bg-card text-foreground rounded-sm relative">
          <div className="absolute top-4 right-4 text-muted-foreground/60">
            <Target className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-bold pr-7">
            AVERAGE ACCURACY
          </p>
          <div className="flex flex-wrap items-baseline gap-2.5 mt-2">
            <span className="text-3xl font-mono font-bold text-foreground tabular-nums">
              {stats.averageScore}%
            </span>
            {stats.totalRuns > 0 && (
              <span className={cn("font-mono text-sm font-black px-2 py-0.5 rounded-sm border-2 tabular-nums", gradeBgColor(avgGrade))}>
                {avgGrade}
              </span>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground font-mono font-bold uppercase tracking-[0.1em] mt-3 tabular-nums">
            BEST SINGLE ATTEMPT: {stats.bestScore}%
          </p>
        </div>

        {/* Peak Correctness Streak Card */}
        <div className="ink-frame-sm p-5 bg-card text-foreground rounded-sm relative">
          <div className="absolute top-4 right-4 text-muted-foreground/60">
            <Zap className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-bold pr-7">
            BEST ANSWER STREAK
          </p>
          <p className="text-3xl font-mono font-bold tracking-tight text-foreground mt-2 tabular-nums">
            ×{peakQuestionStreak}
          </p>
          <p className="text-[10px] text-muted-foreground font-mono font-bold uppercase tracking-[0.1em] mt-3">
            BEST IN-QUIZ FOCUS CHAIN
          </p>
        </div>

        {/* Average Response Time Card */}
        <div className="ink-frame-sm p-5 bg-card text-foreground rounded-sm relative">
          <div className="absolute top-4 right-4 text-muted-foreground/60">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-bold pr-7">
            AVERAGE ANSWER SPEED
          </p>
          <p className="text-3xl font-mono font-bold tracking-tight text-foreground mt-2 tabular-nums">
            {formatTime(Math.round((stats.averageResponseTimeMs || 0) / 1000))}
          </p>
          <p className="text-[10px] text-muted-foreground font-mono font-bold uppercase tracking-[0.1em] mt-3 tabular-nums">
            {stats.averageResponseTimeMs ? `${Math.round(stats.averageResponseTimeMs)}ms per question` : "untimed"}
          </p>
        </div>
      </div>

      {/* ─── CRAMMING EXAM READINESS INDEX ────────────────────────────────── */}
      <div className="ink-frame tex-surface-deep p-5 sm:p-6 rounded-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-bold inline-flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-status-info shrink-0" aria-hidden="true" />
                <span>DIAGNOSTIC TELEMETRY // 24-HOUR FORECAST</span>
              </span>
              <span className={cn("ink-stamp text-[10px] px-2 py-0.5", cramVerdict.badgeColor)}>
                {cramVerdict.badge}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-serif font-black text-foreground tracking-tight flex flex-wrap items-center gap-2.5">
              <span>EXAM CRAM READINESS:</span>
              <span className="ink-stamp bg-primary text-primary-foreground text-base sm:text-lg px-2.5 py-0.5 tabular-nums">
                {cramScore !== null ? `${cramScore}%` : "—"}
              </span>
            </h2>
            <p className="text-xs sm:text-sm font-sans text-foreground/90 leading-relaxed">
              {cramVerdict.text}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 border-t-2 md:border-t-0 md:border-l-2 border-frame/30 pt-4 md:pt-0 md:pl-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-bold">
              ESTIMATED RECALL
            </span>
            <span className="font-mono text-2xl sm:text-3xl font-bold text-foreground tabular-nums mt-0.5">
              {avgRetrievability !== null ? `${avgRetrievability}%` : "—"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground mt-0.5">
              AVERAGE RETRIEVABILITY (DSR)
            </span>
          </div>
        </div>
      </div>

      {/* ─── DUAL GRID COLUMN SPLIT ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Streak Ascent & Category Retrievability Ranking */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <div className="border-b-2 border-frame pb-2.5">
              <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2">
                <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] tabular-nums">
                  01
                </span>
                <span className="text-muted-foreground" aria-hidden="true">//</span>
                <span>STUDY STREAK PROGRESS</span>
              </h2>
            </div>
            <StreakAscent
              currentStreak={dayStreak}
              bestStreak={stats.bestStreak || dayStreak}
              className="w-full"
            />
          </div>

          {/* Clean Ranked Category Retrievability List */}
          <div className="space-y-4">
            <div className="border-b-2 border-frame pb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2">
                <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] tabular-nums">
                  02
                </span>
                <span className="text-muted-foreground" aria-hidden="true">//</span>
                <span>TOPIC RETENTION RANKING (SM-2 DSR)</span>
              </h2>
              <span className="font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
                LOWEST FIRST
              </span>
            </div>

            {categoryStats.length === 0 ? (
              <div
                className="p-5 border-2 border-dashed border-frame/60 bg-surface-deep/60 rounded-sm text-center text-xs font-mono text-muted-foreground"
                role="status"
                aria-live="polite"
              >
                No active subject telemetry recorded yet.
              </div>
            ) : (
              <div className="ink-frame bg-card rounded-sm divide-y-2 divide-frame/25 overflow-hidden">
                {categoryStats.map((item, idx) => {
                  const isCritical = item.retrievabilityPct < 60
                  const isDueSoon = item.retrievabilityPct >= 60 && item.retrievabilityPct < 85
                  const badgeStyle = isCritical
                    ? "bg-status-danger text-status-danger-foreground border-frame"
                    : isDueSoon
                      ? "bg-status-warning text-status-warning-foreground border-frame"
                      : "bg-status-success text-status-success-foreground border-frame"
                  const tierTag = isCritical ? "! CRITICAL" : isDueSoon ? "● REVIEW" : "✓ SOLID"

                  return (
                    <div key={item.category} className="p-3.5 flex items-center justify-between gap-3 hover:bg-surface-deep/70 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[10px] font-bold text-muted-foreground w-5 tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <div className="min-w-0">
                          <p className="font-sans text-xs font-bold text-foreground truncate">
                            {formatLabel(item.category)}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
                            {item.totalQuestions} questions in pool
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={cn("ink-stamp text-[10px] px-2 py-0.5 tabular-nums whitespace-nowrap", badgeStyle)}>
                          {tierTag} · {item.retrievabilityPct}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Missions, Milestones & Settings */}
        <div className="lg:col-span-7 space-y-8">
          {/* Daily Missions Panel */}
          <div className="space-y-4">
            <div className="border-b-2 border-frame pb-2.5">
              <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2">
                <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] tabular-nums">
                  03
                </span>
                <span className="text-muted-foreground" aria-hidden="true">//</span>
                <span>DAILY STUDY GOALS</span>
              </h2>
            </div>

            <div className="ink-frame bg-card rounded-sm p-5 sm:p-6 divide-y-2 divide-frame/20">
              {missions.map((mission) => (
                <div key={mission.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                  <div
                    className={cn(
                      "w-6 h-6 rounded-sm flex items-center justify-center shrink-0 border-2 mt-0.5",
                      mission.completed
                        ? "border-frame bg-status-success text-status-success-foreground"
                        : "border-frame/50 bg-surface-deep text-muted-foreground"
                    )}
                    aria-hidden="true"
                  >
                    {mission.completed && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          "font-mono text-xs font-bold uppercase tracking-[0.12em]",
                          mission.completed ? "text-status-success" : "text-foreground"
                        )}
                      >
                        {mission.title}
                      </p>
                      <span className="font-mono text-[10px] font-bold text-muted-foreground tabular-nums shrink-0">
                        {mission.current} / {mission.target}
                      </span>
                    </div>
                    <p className="text-xs font-sans text-muted-foreground mt-1 leading-relaxed">
                      {mission.description}
                    </p>

                    {/* Progress meter */}
                    <div
                      className="mt-2.5 w-full h-2.5 bg-surface-deep border-2 border-frame rounded-sm overflow-hidden"
                      role="meter"
                      aria-label={mission.title}
                      aria-valuemin={0}
                      aria-valuemax={mission.target}
                      aria-valuenow={mission.current}
                    >
                      <div
                        className={cn(
                          "h-full transition-all duration-500",
                          mission.completed ? "bg-status-success" : "bg-primary"
                        )}
                        style={{ width: `${Math.min(100, (mission.current / mission.target) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Long-Term Milestones Panel */}
          <div className="space-y-4">
            <div className="border-b-2 border-frame pb-2.5">
              <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-foreground uppercase flex items-center gap-2">
                <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] tabular-nums">
                  04
                </span>
                <span className="text-muted-foreground" aria-hidden="true">//</span>
                <span>LONG-TERM MILESTONES</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className={cn(
                    "p-4 rounded-sm relative overflow-hidden transition-colors",
                    milestone.completed
                      ? "ink-frame-sm bg-card border-t-4 border-t-status-success"
                      : "border-2 border-frame/55 bg-surface-deep/65"
                  )}
                >
                  {/* Subtle completed background icon */}
                  {milestone.completed && (
                    <div className="absolute -bottom-2 -right-2 text-status-success/10 pointer-events-none" aria-hidden="true">
                      <Trophy className="w-16 h-16" />
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-2.5 relative z-10">
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "font-mono text-xs font-bold uppercase tracking-[0.12em]",
                          milestone.completed ? "text-status-success" : "text-foreground"
                        )}
                      >
                        {milestone.title}
                      </p>
                      <p className="text-xs font-sans text-muted-foreground mt-1 leading-snug">
                        {milestone.description}
                      </p>
                    </div>

                    <div
                      className={cn(
                        "ink-stamp min-w-[36px] h-7 px-1.5 flex items-center justify-center shrink-0 text-[10px] tabular-nums",
                        milestone.completed
                          ? "bg-status-success text-status-success-foreground border-frame"
                          : "bg-card text-foreground border-frame/60"
                      )}
                    >
                      {milestone.completed ? "★" : `${Math.round((milestone.current / milestone.target) * 100)}%`}
                    </div>
                  </div>

                  <div
                    className="mt-4 w-full h-2 bg-surface-deep border border-frame rounded-sm overflow-hidden relative z-10"
                    role="meter"
                    aria-label={milestone.title}
                    aria-valuemin={0}
                    aria-valuemax={milestone.target}
                    aria-valuenow={milestone.current}
                  >
                    <div
                      className={cn(
                        "h-full transition-all duration-500",
                        milestone.completed ? "bg-status-success" : "bg-foreground"
                      )}
                      style={{ width: `${Math.min(100, (milestone.current / milestone.target) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CAUTION / DATA MANAGEMENT PANEL */}
          <div className="space-y-4 pt-2">
            <div className="border-b-2 border-status-danger pb-2.5">
              <h2 className="font-mono text-[11px] font-bold tracking-[0.16em] text-status-danger uppercase flex items-center gap-2">
                <span className="ink-stamp bg-status-danger text-status-danger-foreground border-frame px-2 py-0.5 text-[10px] tabular-nums">
                  05
                </span>
                <span className="text-muted-foreground" aria-hidden="true">//</span>
                <span>DATA SETTINGS</span>
              </h2>
            </div>

            <div className="ink-frame-sm border-status-danger bg-status-danger/10 rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="font-mono text-xs font-bold text-foreground uppercase tracking-[0.12em] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-status-danger shrink-0" aria-hidden="true" />
                  <span>RESET ALL STUDY DATA</span>
                </p>
                <p className="text-xs font-sans text-foreground/85 max-w-md leading-relaxed">
                  This action deletes all your completed quizzes, study streaks, best streak records, and progress stats. This cannot be undone.
                </p>
              </div>

              {!showConfirmReset ? (
                <button
                  type="button"
                  onClick={() => setShowConfirmReset(true)}
                  aria-label="RESET_DATA: wipe all local telemetry and run data"
                  className="ink-btn bg-card text-status-danger border-status-danger hover:bg-status-danger hover:text-status-danger-foreground px-4 py-2 rounded-sm text-xs font-mono font-bold tracking-[0.12em] cursor-pointer shrink-0 uppercase inline-flex items-center gap-1.5 focus-ring"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>RESET_DATA</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="CONFIRM: wipe all local study data"
                    className="ink-btn bg-status-danger text-status-danger-foreground border-frame hover:opacity-90 px-3.5 py-2 rounded-sm text-xs font-mono font-bold tracking-[0.12em] cursor-pointer uppercase inline-flex items-center gap-1.5 focus-ring"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>CONFIRM</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfirmReset(false)}
                    aria-label="CANCEL: keep local study data"
                    className="ink-btn bg-card hover:bg-secondary text-foreground px-3.5 py-2 rounded-sm text-xs font-mono font-bold tracking-[0.12em] cursor-pointer uppercase focus-ring"
                  >
                    CANCEL
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
