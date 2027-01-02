import React from "react"
import { cn } from "@/lib/utils"
import { SectionLabel, PlusIcon } from "@/components/mold/subject/subject-selector-components"
import { UserSubjectCard } from "@/components/mold/subject/user-subject-card"
import { ExampleModuleCard } from "@/components/mold/subject/example-module-card"
import { InkHingeDivider } from "@/components/mold/common/ink-ornaments"
import type { SketchCardRadius } from "@/components/mold/common/sketch-card"
import { toSubjectData } from "@/lib/subject-persistence"
import type { FullSubjectData } from "@/lib/mold-types"
import type { ExampleManifestEntry } from "@/app/actions"

const DECK_RADII: SketchCardRadius[] = ["a", "b", "c"]

interface CreateImportHeroCardProps {
  compact?: boolean
  onCreateSubject: () => void
  onImportSubject: () => void
}

export function CreateImportHeroCard({
  compact = false,
  onCreateSubject,
  onImportSubject,
}: CreateImportHeroCardProps) {
  return (
    <section
      aria-label="Create or import a subject"
      className={cn(
        "ink-frame-sm tex-surface-deep border-l-4 border-l-accent rounded-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
        compact ? "px-5 py-4" : "px-5 py-5 sm:px-6 sm:py-6"
      )}
    >
      <div className="space-y-1 min-w-0 flex-1">
        <p className={cn("font-serif font-black text-foreground leading-tight tracking-tight", compact ? "text-xl" : "text-2xl sm:text-3xl")}>
          Create Your Own Study Deck
        </p>
        <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
          Turn lecture notes, slides, or past exams into an adaptive roadmap in about 60 seconds.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onCreateSubject}
          className="ink-btn-gold flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground cursor-pointer"
        >
          <PlusIcon aria-hidden="true" />
          <span>Create Subject</span>
        </button>
        <button
          type="button"
          onClick={onImportSubject}
          className="ink-btn bg-card text-foreground hover:bg-secondary flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground cursor-pointer"
        >
          Import Study File
        </button>
      </div>
    </section>
  )
}

interface YourSubjectsSectionProps {
  subjects: FullSubjectData[]
  confirmDeleteId: string | null
  onSelect: (subject: FullSubjectData) => void
  onShare: (subject: FullSubjectData) => void
  onDeleteConfirm: (id: string) => void
  onDeleteCancel: () => void
  onRemoveClick: (id: string) => void
}

export function YourSubjectsSection({
  subjects,
  confirmDeleteId,
  onSelect,
  onShare,
  onDeleteConfirm,
  onDeleteCancel,
  onRemoveClick,
}: YourSubjectsSectionProps) {
  return (
    <section className="flex flex-col gap-5 min-w-0">
      <SectionLabel label="Your Subjects" count={subjects.length} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {subjects.map((full, idx) => {
          const data = toSubjectData(full)
          const isConfirming = confirmDeleteId === full.id
          const categoryCount = data.categories.length

          return (
            <UserSubjectCard
              key={full.id}
              full={full}
              isConfirming={isConfirming}
              categoryCount={categoryCount}
              onSelect={onSelect}
              onShare={onShare}
              onDeleteConfirm={onDeleteConfirm}
              onDeleteCancel={onDeleteCancel}
              onRemoveClick={onRemoveClick}
              radius={DECK_RADII[idx % DECK_RADII.length]}
              tilt={idx % 2 === 0 ? "n4" : "p4"}
            />
          )
        })}
      </div>
    </section>
  )
}

interface ExampleModulesSectionProps {
  examples: ExampleManifestEntry[]
  examplesLoading: boolean
  exampleError: string | null
  loadingExampleId: string | null
  onExampleLoad: (entry: ExampleManifestEntry) => void
  onExampleShare: (e: React.MouseEvent, entry: ExampleManifestEntry) => void
}

export function ExampleModulesSection({
  examples,
  examplesLoading,
  exampleError,
  loadingExampleId,
  onExampleLoad,
  onExampleShare,
}: ExampleModulesSectionProps) {
  return (
    <div className="min-w-0">
      <InkHingeDivider seed={1} inline fillClass="fill-surface-deep" />
      <section className="tex-surface-deep p-5 sm:p-6 rounded-b-sm border-x-2 border-b-2 border-frame flex flex-col gap-5 min-w-0">
        <SectionLabel label="Ready-to-Study Subjects" count={examples.length} />

        {exampleError && (
          <p
            role="status"
            aria-live="polite"
            className="ink-frame-sm bg-card border-l-4 border-l-status-danger text-status-danger px-4 py-3 text-xs font-mono font-bold flex items-start gap-2 rounded-sm break-words"
          >
            <span aria-hidden="true">!</span>
            <span className="min-w-0 flex-1">{exampleError}</span>
          </p>
        )}

        {examplesLoading ? (
          <div role="status" aria-live="polite" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <span className="sr-only">Loading subjects...</span>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                aria-hidden="true"
                className="ink-frame-sm bg-card h-36 rounded-sm animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {examples.map((entry, idx) => {
              const isLoading = loadingExampleId === entry.id
              const isLastAndOdd = idx === examples.length - 1 && examples.length % 2 !== 0
              return (
                <div key={entry.id} className={cn("min-w-0 flex flex-col", isLastAndOdd && "sm:col-span-2")}>
                  <ExampleModuleCard
                    entry={entry}
                    isLoading={isLoading}
                    onLoad={onExampleLoad}
                    onShare={onExampleShare}
                    radius={DECK_RADII[idx % DECK_RADII.length]}
                    tilt={isLastAndOdd ? "none" : idx % 2 === 0 ? "n4" : "p4"}
                  />
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
