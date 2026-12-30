"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { SubjectPromptBuilder } from "@/lib/subject/prompt-builder"
import type { FullSubjectData, StudyGoalPreset } from "@/lib/mold-types"
import { trackStudyEvent } from "@/lib/study/study-client"
import { QuickForgeStep1, QuickForgeStep2, QuickForgeStep3 } from "./quick-forge-steps"
import {
  FORGE_STEPS,
  QuickForgeStepper,
  buildForgedSubject,
  copyPromptText,
} from "./quick-forge-helpers"

const FOCUS_CLASS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

interface QuickSubjectForgeModalProps {
  existingIds: string[]
  onCreated: (subject: FullSubjectData) => void
  onOpenFullImporter?: () => void
  onClose: () => void
}

export function QuickSubjectForgeModal({
  existingIds,
  onCreated,
  onOpenFullImporter,
  onClose,
}: QuickSubjectForgeModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [courseName, setCourseName] = useState("")
  const [studyGoal, setStudyGoal] = useState<StudyGoalPreset>("finals_prep")
  const [outputText, setOutputText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [showPromptPreview, setShowPromptPreview] = useState(false)
  const startedAtRef = useRef<number>(Date.now())
  const dialogRef = useRef<HTMLDivElement>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const didMountRef = useRef(false)

  const targetQuestionCount = studyGoal === "quick_drill" ? 12 : 25
  const generatedPrompt = useMemo(
    () =>
      new SubjectPromptBuilder()
        .setTopic(courseName.trim() || "My Course")
        .setQuestionCount(targetQuestionCount)
        .build(),
    [courseName, targetQuestionCount]
  )

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    stepHeadingRef.current?.focus()
  }, [step])

  const handleCopyPrompt = async () => {
    await copyPromptText(generatedPrompt)
    setCopiedPrompt(true)
    window.setTimeout(() => setCopiedPrompt(false), 2000)
  }

  const handleClipboardPaste = async () => {
    setError(null)
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.readText) {
        throw new Error("Clipboard unavailable")
      }
      const text = await navigator.clipboard.readText()
      if (!text.trim()) {
        setError("Clipboard is empty. Copy your AI's reply first, or press Ctrl+V in the box below.")
        textareaRef.current?.focus()
        return
      }
      setOutputText(text)
    } catch {
      setError("Clipboard access is blocked. Click the box below and press Ctrl+V (or Cmd+V) to paste.")
      textareaRef.current?.focus()
    }
  }

  const processPayload = (rawInput: string) => {
    setError(null)
    const { subject, error: parseErr } = buildForgedSubject(rawInput, courseName, studyGoal, existingIds)
    if (!subject) {
      setError(parseErr || "Could not read the pasted reply. Copy the AI's complete response and try again.")
      return
    }
    trackStudyEvent({
      subjectId: subject.id,
      eventType: "subject_created",
      durationMs: Math.max(0, Date.now() - startedAtRef.current),
      studyGoal,
      createMethod: "quick_forge",
    })
    onCreated(subject)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = String(reader.result ?? "")
      setOutputText(content)
      processPayload(content)
    }
    reader.readAsText(file)
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-forge-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="ink-frame bg-card rounded-sm w-full max-w-xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b-2 border-frame pb-3">
            <div className="min-w-0 flex-1">
              <span className="ink-stamp inline-block whitespace-nowrap bg-foreground text-background text-[10px] px-2 py-0.5 tabular-nums">
                + NEW SUBJECT · STEP {step} OF 3
              </span>
              <h2
                ref={stepHeadingRef}
                id="quick-forge-title"
                tabIndex={-1}
                className="font-serif font-bold text-xl text-foreground mt-1 outline-none"
              >
                {FORGE_STEPS[step - 1].heading}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick subject creator"
              className={cn(
                "ink-btn bg-surface-deep text-foreground min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] p-1.5 rounded-sm inline-flex items-center justify-center cursor-pointer shrink-0",
                FOCUS_CLASS
              )}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <QuickForgeStepper step={step} />

          {step === 1 && (
            <QuickForgeStep1
              courseName={courseName}
              setCourseName={setCourseName}
              studyGoal={studyGoal}
              setStudyGoal={setStudyGoal}
              onOpenFullImporter={onOpenFullImporter}
              onSkipToPaste={() => setStep(3)}
              onNext={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <QuickForgeStep2
              targetQuestionCount={targetQuestionCount}
              generatedPrompt={generatedPrompt}
              copiedPrompt={copiedPrompt}
              showPromptPreview={showPromptPreview}
              onTogglePreview={() => setShowPromptPreview((prev) => !prev)}
              onCopyPrompt={handleCopyPrompt}
              onBack={() => setStep(1)}
              onNext={() => setStep(3)}
            />
          )}
          {step === 3 && (
            <QuickForgeStep3
              outputText={outputText}
              error={error}
              onChange={(val) => {
                setOutputText(val)
                setError(null)
              }}
              onClipboardPaste={handleClipboardPaste}
              onFileUpload={handleFileUpload}
              onBack={() => setStep(2)}
              onSubmit={() => processPayload(outputText)}
              textareaRef={textareaRef}
            />
          )}
        </div>
      </div>
    </div>
  )
}
