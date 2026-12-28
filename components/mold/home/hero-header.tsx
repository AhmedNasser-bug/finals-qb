"use client"

import Image from "next/image"
import Link from "next/link"
import type { SubjectData, Achievement } from "@/lib/mold-types"
import { cn } from "@/lib/utils"
import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs"
import { hasClerk } from "@/lib/user-storage"

interface HeroHeaderProps {
  subject: SubjectData
  achievements: Achievement[]
  onTrophyClick?: () => void
  onChangeSubject?: () => void
  onImportNew?: () => void
  className?: string
}

export function HeroHeader({
  subject,
  achievements,
  onTrophyClick,
  onChangeSubject,
  onImportNew,
  className,
}: HeroHeaderProps) {
  const unlocked = achievements.filter((a) => a.unlockedAt !== null).length
  const total = achievements.length

  return (
    <header className={cn("tex-surface-deep border-b-[2.5px] border-frame", className)}>
      {/* Unified Control Center Top Bar */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3 border-b-2 border-frame/40 bg-card/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-status-success border border-frame shrink-0" aria-hidden="true" />
          <Image
            src="/logo.png"
            alt=""
            role="presentation"
            aria-hidden="true"
            width={22}
            height={22}
            className="shrink-0 rounded-sm border border-frame/60"
            priority
          />
          <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] shrink-0">
            MASTERY_PROTOCOL //
          </span>
          <span className="text-xs font-mono font-bold text-foreground uppercase truncate max-w-[180px] sm:max-w-[280px]">
            {subject.name}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-3 text-[10px] font-mono font-bold text-muted-foreground tabular-nums">
          <span className="text-frame/40 select-none" aria-hidden="true">|</span>
          <span>{subject.totalQuestions} QUESTIONS</span>
          <span>{subject.categories.length} SECTORS</span>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {onChangeSubject && (
            <button
              type="button"
              onClick={onChangeSubject}
              title="Change active subject"
              aria-label="Switch active subject"
              className="ink-btn bg-card text-foreground hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-[0.14em] px-3 py-1.5 rounded-sm focus-ring min-h-[32px] cursor-pointer whitespace-nowrap"
            >
              SWITCH SUBJECT
            </button>
          )}
          {onImportNew && (
            <button
              type="button"
              onClick={onImportNew}
              title="Import a new subject JSON file"
              aria-label="Import a new subject"
              className="ink-btn bg-card text-foreground hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-[0.14em] px-3 py-1.5 rounded-sm focus-ring min-h-[32px] cursor-pointer whitespace-nowrap"
            >
              IMPORT NEW
            </button>
          )}

          <Link
            href="/analytics"
            title="Open Microsoft Clarity & Lighthouse Analytics Lab"
            aria-label="Open Telemetry and Lighthouse Analytics Lab"
            className="ink-btn-primary text-[10px] font-mono font-bold uppercase tracking-[0.14em] px-3 py-1.5 rounded-sm focus-ring min-h-[32px] flex items-center justify-center cursor-pointer whitespace-nowrap"
          >
            ANALYTICS LAB
          </Link>

          {hasClerk && (
            <>
              <span className="text-frame/40 select-none" aria-hidden="true">|</span>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="ink-btn bg-card text-foreground hover:bg-secondary text-[10px] font-mono font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-sm focus-ring cursor-pointer min-h-[32px]"
                  >
                    SIGN IN
                  </button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <UserButton
                  appearance={{
                    elements: {
                      userButtonAvatarBox: "w-6 h-6 border-2 border-frame rounded-sm",
                      userButtonTrigger: "focus-ring cursor-pointer",
                    },
                  }}
                />
              </Show>
            </>
          )}
        </div>
      </div>

      {/* Main hero */}
      <div className="px-4 sm:px-6 py-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <p className="ink-stamp self-start bg-card text-foreground border-frame px-2.5 py-0.5 text-[10px] tracking-[0.16em]">
            SUBJECT_LOADED
          </p>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-serif font-black tracking-tight text-foreground text-balance leading-tight break-words">
            {subject.name}
          </h1>
          <p className="text-sm font-sans text-muted-foreground text-pretty max-w-xl leading-relaxed">
            {subject.description}
          </p>
        </div>

        {/* Trophy counter */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex flex-col items-end gap-1" role="status" aria-live="polite">
            <p className="text-[10px] font-mono font-bold text-muted-foreground tracking-[0.14em] uppercase">
              ACHIEVEMENTS
            </p>
            <p className="text-xl sm:text-2xl font-mono tabular-nums font-bold text-foreground leading-none">
              {unlocked}
              <span className="text-muted-foreground text-sm font-normal">/{total}</span>
            </p>
            {/* Visual Progress Track */}
            <div
              className="w-20 sm:w-24 h-2 bg-card border-2 border-frame rounded-sm overflow-hidden mt-0.5"
              role="meter"
              aria-label={`Achievement progress: ${unlocked} of ${total}`}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={unlocked}
            >
              <div
                className={cn(
                  "h-full transition-all duration-500 ease-out",
                  total > 0 && unlocked === total ? "bg-status-success" : "bg-primary",
                  unlocked > 0 && unlocked < total && "border-r border-frame"
                )}
                style={{ width: `${total > 0 ? (unlocked / total) * 100 : 0}%` }}
              />
            </div>
          </div>
          {onTrophyClick ? (
            <button
              type="button"
              onClick={onTrophyClick}
              className={cn(
                "w-12 h-12 rounded-sm flex items-center justify-center cursor-pointer focus-ring",
                total > 0 && unlocked === total
                  ? "ink-btn-primary"
                  : "ink-btn bg-card text-foreground hover:bg-secondary"
              )}
              title={`${unlocked} of ${total} achievements unlocked — click to view gallery`}
              aria-label={`View achievements gallery (${unlocked} of ${total} unlocked)`}
            >
              <span className="inline-flex items-center justify-center ink-boil" aria-hidden="true">
                <TrophyIcon className="w-6 h-6" />
              </span>
            </button>
          ) : (
            <div
              className={cn(
                "w-12 h-12 rounded-sm ink-frame-sm flex items-center justify-center",
                total > 0 && unlocked === total
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-foreground"
              )}
              title={`${unlocked} of ${total} achievements unlocked`}
            >
              <span className="inline-flex items-center justify-center ink-boil" aria-hidden="true">
                <TrophyIcon className="w-6 h-6" />
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  )
}
