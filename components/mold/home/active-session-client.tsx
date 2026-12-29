"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { HomeScreen } from "@/components/mold/home/home-screen"
import { getActiveSubject, clearActiveSubject } from "@/lib/active-subject-store"
import {
  loadSubjects,
  saveSubjects,
  addSubject,
  validateSubjectData,
} from "@/lib/subject-persistence"
import type { FullSubjectData } from "@/lib/mold-types"

const exampleFetchCache = new Map<string, Promise<any>>()

function ActiveSessionContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeSubject, setActiveSubjectState] = useState<FullSubjectData | null>(null)
  const [subjects, setSubjects] = useState<FullSubjectData[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.startsWith("#share=")) {
      router.replace(`/subjects${window.location.hash}`)
      return
    }

    const allSubjects = loadSubjects()
    setSubjects(allSubjects)

    const subjectId = searchParams.get("subject")
    if (subjectId) {
      const decodedId = decodeURIComponent(subjectId)
      const found = allSubjects.find((s) => s.id === decodedId)
      if (found) {
        setActiveSubjectState(found)
        setReady(true)
        return
      }

      let active = true
      const fetchExample = async () => {
        try {
          const url = `/examples/${decodedId}.json`
          let fetchPromise = exampleFetchCache.get(url)
          if (!fetchPromise) {
            fetchPromise = fetch(url).then((res) => {
              if (!res.ok) throw new Error("Not OK")
              return res.json()
            })
            exampleFetchCache.set(url, fetchPromise)
          }

          const raw = await fetchPromise
          const result = validateSubjectData(raw)
          if (result.valid && result.subject && active) {
            setActiveSubjectState(result.subject)
            setReady(true)
            return
          }
        } catch {
          // ignore fetch/validation error, fall through to fallback
        }
        if (active) {
          fallbackToSessionOrRedirect()
        }
      }
      fetchExample()
      return () => {
        active = false
      }
    } else {
      fallbackToSessionOrRedirect()
    }

    function fallbackToSessionOrRedirect() {
      const sessionSubject = getActiveSubject()
      if (sessionSubject) {
        clearActiveSubject()
        setActiveSubjectState(sessionSubject)
        setReady(true)
        return
      }

      router.replace("/subjects")
    }
  }, [router, searchParams])

  function handleSubjectAdded(incoming: FullSubjectData) {
    const updated = addSubject(subjects, incoming)
    saveSubjects(updated)
    setSubjects(updated)
    setActiveSubjectState(incoming)
    router.replace(`/?subject=${encodeURIComponent(incoming.id)}`)
  }

  function handleChangeSubject() {
    setActiveSubjectState(null)
    router.push("/subjects")
  }

  if (!ready || !activeSubject) {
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

  return (
    <HomeScreen
      activeSubject={activeSubject}
      allSubjectIds={subjects.map((s) => s.id)}
      onAddSubject={handleSubjectAdded}
      onChangeSubject={handleChangeSubject}
    />
  )
}

export function ActiveSessionClient() {
  return (
    <Suspense
      fallback={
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
      }
    >
      <ActiveSessionContent />
    </Suspense>
  )
}
