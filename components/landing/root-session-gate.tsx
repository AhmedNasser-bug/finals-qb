"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getActiveSubject } from "@/lib/active-subject-store"
import { ActiveSessionClient } from "@/components/mold/home/active-session-client"

interface RootSessionGateProps {
  children: React.ReactNode
}

export function RootSessionGate({ children }: RootSessionGateProps) {
  const router = useRouter()
  const [hasSessionSubject, setHasSessionSubject] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.startsWith("#share=")) {
      router.replace(`/subjects${window.location.hash}`)
      return
    }

    const sessionSubject = getActiveSubject()
    if (sessionSubject) {
      setHasSessionSubject(true)
    }
  }, [router])

  if (hasSessionSubject) {
    return <ActiveSessionClient />
  }

  return <>{children}</>
}
