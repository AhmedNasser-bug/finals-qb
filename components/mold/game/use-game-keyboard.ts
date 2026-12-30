"use client"

import { useEffect } from "react"
import type { GameConfig, GameState, Question } from "@/lib/mold-types"
import { toggleAudioMute } from "@/lib/audio/sound-engine"

interface UseGameKeyboardArgs {
  state: GameState
  currentQuestion: Question | null | undefined
  config: GameConfig
  initialLockRemaining: number
  hintUsedThisQuestion: boolean
  showHint: boolean
  isCheatSheetOpen: boolean
  setCheatSheetOpen: (open: boolean) => void
  onSelectOption: (label: string) => void
  onRevealAnswer: () => void
  onNextQuestion: () => void
  onRequestHint: () => void
  onInstantRestart?: () => void
}

export function useGameKeyboard({
  state,
  currentQuestion,
  config,
  initialLockRemaining,
  hintUsedThisQuestion,
  showHint,
  isCheatSheetOpen,
  setCheatSheetOpen,
  onSelectOption,
  onRevealAnswer,
  onNextQuestion,
  onRequestHint,
  onInstantRestart,
}: UseGameKeyboardArgs) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Never hijack browser/OS shortcuts (Ctrl+A, Cmd+H, Alt+R, etc.)
      if (e.ctrlKey || e.metaKey || e.altKey) return

      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return
      }

      if (e.key === "Escape") {
        if (isCheatSheetOpen) {
          e.preventDefault()
          setCheatSheetOpen(false)
        }
        return
      }

      if (e.key === "m" || e.key === "M") {
        e.preventDefault()
        toggleAudioMute()
        return
      }

      if ((e.key === "r" || e.key === "R") && (state.phase === "playing" || state.phase === "reviewing")) {
        e.preventDefault()
        onInstantRestart?.()
        return
      }

      if (state.phase !== "playing" && state.phase !== "reviewing") return

      if (!state.isRevealed && currentQuestion?.options && state.phase === "playing") {
        const num = parseInt(e.key, 10)
        if (!isNaN(num) && num >= 1 && num <= currentQuestion.options.length) {
          e.preventDefault()
          onSelectOption(currentQuestion.options[num - 1].label)
          return
        }

        const keyUpper = e.key.toUpperCase()
        const optionIndex = currentQuestion.options.findIndex((opt) => opt.label.toUpperCase() === keyUpper)
        if (optionIndex !== -1) {
          e.preventDefault()
          onSelectOption(currentQuestion.options[optionIndex].label)
          return
        }
      }

      // Let focused buttons/links handle their own Enter/Space activation cleanly
      const isInteractiveFocus =
        !!target &&
        (target.tagName === "BUTTON" ||
          target.tagName === "A" ||
          target.tagName === "SELECT" ||
          target.getAttribute("role") === "button")

      if ((e.key === "Enter" || e.key === " ") && !isInteractiveFocus) {
        if (!state.isRevealed && state.selectedOption !== null && state.phase === "playing") {
          e.preventDefault()
          onRevealAnswer()
          return
        }
        if (state.isRevealed || state.phase === "reviewing") {
          e.preventDefault()
          onNextQuestion()
          return
        }
      }

      if ((e.key === "h" || e.key === "H") && config.hintsEnabled && !state.isRevealed && state.phase === "playing") {
        if (initialLockRemaining === 0 && !hintUsedThisQuestion && !showHint) {
          e.preventDefault()
          onRequestHint()
          return
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [
    state.phase,
    state.isRevealed,
    state.selectedOption,
    currentQuestion,
    config.hintsEnabled,
    initialLockRemaining,
    hintUsedThisQuestion,
    showHint,
    isCheatSheetOpen,
    setCheatSheetOpen,
    onSelectOption,
    onRevealAnswer,
    onNextQuestion,
    onRequestHint,
    onInstantRestart,
  ])
}
