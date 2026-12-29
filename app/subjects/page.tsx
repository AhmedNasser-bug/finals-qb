"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SubjectSelector } from "@/components/mold/subject/subject-selector"
import { ShareReceiver } from "@/components/mold/subject/share-receiver"
import {
  loadSubjects,
  saveSubjects,
  addSubject,
  removeSubject,
} from "@/lib/subject-persistence"
import { detectShareHash } from "@/lib/subject-sharing"
import type { FullSubjectData } from "@/lib/mold-types"

type SubjectsView = "loading" | "receiving" | "selecting"

export default function SubjectsPage() {
  const router = useRouter()
  const [view, setView] = useState<SubjectsView>("loading")
  const [subjects, setSubjects] = useState<FullSubjectData[]>([])
  const [sharePayload, setSharePayload] = useState<string | null>(null)

  // ── Hydrate from localStorage; detect share hash ─────────────────────────
  useEffect(() => {
    const stored = loadSubjects()
    setSubjects(stored)

    const payload = detectShareHash()
    if (payload) {
      setSharePayload(payload)
      setView("receiving")
      return
    }

    setView("selecting")
  }, [])

  // ── Handlers ──────────────────────────────────────────────────────────────

  function handleSubjectSelected(subject: FullSubjectData) {
    // Client transition preserves theme/providers with zero document reload flash
    router.push(`/?subject=${encodeURIComponent(subject.id)}`)
  }


  function handleSubjectAdded(incoming: FullSubjectData) {
    const updated = addSubject(subjects, incoming)
    saveSubjects(updated)
    setSubjects(updated)
    router.push(`/?subject=${encodeURIComponent(incoming.id)}`)
  }


  function handleSubjectRemoved(id: string) {
    const updated = removeSubject(subjects, id)
    saveSubjects(updated)
    setSubjects(updated)
  }

  function handleShareAccepted(incoming: FullSubjectData) {
    setSharePayload(null)
    handleSubjectAdded(incoming)
  }

  function handleShareDeclined() {
    setSharePayload(null)
    setView("selecting")
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (view === "loading") {
    return (
      <div className="min-h-screen tex-surface flex items-center justify-center p-4">
        <div
          role="status"
          aria-live="polite"
          className="ink-frame-sm bg-card px-5 py-3 flex items-center gap-3 rounded-sm"
        >
          <span
            className="w-2 h-2 rounded-full bg-primary border border-frame animate-pulse shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-mono font-bold uppercase text-foreground tracking-[0.18em]">
            INITIALISING...
          </span>
        </div>
      </div>
    )
  }

  if (view === "receiving" && sharePayload) {
    return (
      <ShareReceiver
        payload={sharePayload}
        onAccept={handleShareAccepted}
        onDecline={handleShareDeclined}
      />
    )
  }

  return (
    <SubjectSelector
      subjects={subjects}
      onSelect={handleSubjectSelected}
      onAddSubject={handleSubjectAdded}
      onRemoveSubject={handleSubjectRemoved}
    />
  )
}
