"use client"

import { useState, useEffect } from "react"
import type { GameState } from "@/lib/mold-types"

export function useHintTimers(state: GameState) {
  const [showHint, setShowHint] = useState(false)
  const [initialLockRemaining, setInitialLockRemaining] = useState(5)
  const [hintTimeRemaining, setHintTimeRemaining] = useState(10)
  const [hintUsedThisQuestion, setHintUsedThisQuestion] = useState(false)
  const [lastIndex, setLastIndex] = useState(state.currentIndex)

  // Reset hint visibility when question advances
  if (state.currentIndex !== lastIndex) {
    setLastIndex(state.currentIndex)
    setShowHint(false)
    setInitialLockRemaining(5)
    setHintTimeRemaining(10)
    setHintUsedThisQuestion(false)
  }

  // 1. Initial 5s lockout countdown
  useEffect(() => {
    if (state.phase !== "playing" || state.isRevealed) return
    const interval = setInterval(() => {
      setInitialLockRemaining((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [state.currentIndex, state.phase, state.isRevealed])

  // 2. Active 10s display countdown
  useEffect(() => {
    if (!showHint || state.isRevealed || state.phase !== "playing") return
    const interval = setInterval(() => {
      setHintTimeRemaining((prev) => {
        if (prev > 1) return prev - 1
        setShowHint(false)
        return 0
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [showHint, state.isRevealed, state.phase])

  return {
    showHint,
    setShowHint,
    initialLockRemaining,
    hintTimeRemaining,
    hintUsedThisQuestion,
    setHintUsedThisQuestion,
  }
}
