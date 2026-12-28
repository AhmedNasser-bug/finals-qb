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

export function WelcomeBanner() {
  return (
    <div className="ink-frame-sm tex-surface-deep border-l-4 border-l-primary px-5 py-4 flex flex-col gap-2 rounded-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
          {"// WELCOME"}
        </span>
      </div>
      <p className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight tracking-tight">
        Welcome to Finalist
      </p>
      <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
        Load one of the example modules below to get started immediately, or import your own subject file.
      </p>
    </div>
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
  onShowImporter: () => void
}

export function YourSubjectsSection({
  subjects,
  confirmDeleteId,
  onSelect,
  onShare,
  onDeleteConfirm,
  onDeleteCancel,
  onRemoveClick,
  onShowImporter,
}: YourSubjectsSectionProps) {
  return (
    <section className="flex flex-col gap-5 min-w-0">
      <SectionLabel label="YOUR_SUBJECTS" count={subjects.length} />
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

        {/* Import card — dynamically spans 2 columns if user subjects count is even to balance grid layout */}
        <button
          type="button"
          onClick={onShowImporter}
          title="Import a subject via JSON"
          className={cn(
            "ink-btn flex flex-col items-center justify-center gap-3 p-6 border-dashed bg-surface-deep text-foreground hover:bg-primary hover:text-primary-foreground rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground min-h-[140px]",
            subjects.length % 2 === 0 && "sm:col-span-2"
          )}
        >
          <PlusIcon aria-hidden="true" />
          <span>Import Subject</span>
        </button>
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
        <SectionLabel label="EXAMPLE_MODULES" count={examples.length} badge="SERVER" />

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
            <span className="sr-only">Loading example modules...</span>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                aria-hidden="true"
                className="ink-frame-sm bg-card h-44 rounded-sm animate-pulse"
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
