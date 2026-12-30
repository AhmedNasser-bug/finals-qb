"use client"

import React, { type DragEvent } from "react"
import { cn } from "@/lib/utils"
import { PEDAGOGICAL_PRESETS } from "@/lib/prompt-builder"
import type { FullSubjectData } from "@/lib/mold-types"
import type { ValidationResult } from "@/lib/subject-persistence"
import { DropZoneSection, ValidationFeedbackSection } from "./subject-importer-blocks"
import { InfoToolbox } from "./subject-importer-components"
import { AiBotLauncher } from "./ai-bot-launcher"
import { logger } from "@/lib/utils/logger"

// ─── Step 1 Component ────────────────────────────────────────────────────────
interface Step1PresetTopicProps {
  topic: string
  setTopic: (val: string) => void
  useReferenceBank: boolean
  setUseReferenceBank: (val: boolean) => void
  selectedPreset: string
  onPresetSelect: (presetId: string) => void
  onSkipToPaste?: () => void
}

export function Step1PresetTopic({
  topic,
  setTopic,
  useReferenceBank,
  setUseReferenceBank,
  selectedPreset,
  onPresetSelect,
  onSkipToPaste,
}: Step1PresetTopicProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2 min-w-0 flex-1">
          <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
            Step 1 of 5 · Topic & Preset
          </span>
          <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight flex flex-wrap items-center gap-1">
            <span>Choose Your Learning Science Preset</span>
            <InfoToolbox content="Pedagogical presets target specific study goals and cognitive workloads. Google's LearnLM rules are dynamically injected to guide prompt generation." />
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
            Select an optimized pedagogical preset to align with your study goals, then specify the subject domain name.
          </p>
        </div>
        {onSkipToPaste && (
          <button
            type="button"
            onClick={onSkipToPaste}
            className="ink-btn bg-card text-foreground hover:bg-secondary px-3 py-2 min-h-[44px] sm:min-h-[36px] text-[11px] font-mono font-bold uppercase tracking-[0.12em] rounded-sm shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Skip to Paste Output →
          </button>
        )}
      </div>

      {/* Topic Input Box */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="wizard-topic"
          className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase flex flex-wrap items-center justify-between gap-2"
        >
          <span>Enter Subject Topic / Domain Name</span>
          <span className="ink-stamp bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] leading-none rounded-sm">
            REQUIRED
          </span>
        </label>
        <input
          id="wizard-topic"
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="E.g., Theory of Computation, Data Structures, Human Anatomy..."
          className="w-full ink-input px-4 py-2.5 text-sm font-mono placeholder:text-muted-foreground min-h-[44px] rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          autoComplete="off"
        />
      </div>

      {/* Reference Checkbox */}
      <div className="flex items-start gap-3">
        <input
          id="wizard-ref"
          type="checkbox"
          checked={useReferenceBank}
          onChange={(e) => setUseReferenceBank(e.target.checked)}
          className="accent-primary mt-0.5 w-4 h-4 shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        />
        <label htmlFor="wizard-ref" className="flex flex-col cursor-pointer text-left min-w-0">
          <span className="text-xs font-mono font-bold uppercase text-foreground tracking-[0.08em] flex flex-wrap items-center gap-1">
            <span>Align with Attached Question Bank / Syllabus</span>
            <InfoToolbox content="Instructs the AI to strictly align generated questions and terminology with your custom syllabus materials, lectures, or textbook sources." />
          </span>
          <span className="text-xs text-muted-foreground leading-relaxed mt-0.5 font-sans">
            AI strictly mirrors your attached materials, mapping unique concepts, structures, and difficulties exactly.
          </span>
        </label>
      </div>

      {/* Pedagogical Presets Row */}
      <div className="space-y-3">
        <span className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase block">
          Select Pedagogical Study Preset
        </span>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {[
            { id: "finals_prep", name: "Finals Prep", desc: "High Rigor Exam prep", hint: "Scenario-focused exam preparation." },
            { id: "concept_journey", name: "Concept Journey", desc: "Deep Conceptual study", hint: "Explains theories via analogies." },
            { id: "quick_drill", name: "Quick Drill", desc: "Rapid Active Recall", hint: "Short, fast active recall sets." },
            { id: "full_revision", name: "Full Revision", desc: "Exhaustive Review", hint: "Complete syllabus mapping." },
            { id: "custom", name: "Custom Blocks", desc: "Manual parameters", hint: "Customize pedagogical rules manually." }
          ].map((p) => {
            const isSelected = selectedPreset === p.id
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onPresetSelect(p.id)}
                className={cn(
                  "flex flex-col text-left p-4 cursor-pointer min-h-[116px] min-w-0 justify-between rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  isSelected
                    ? "ink-frame-sm bg-primary/15 text-foreground"
                    : "ink-btn bg-card text-foreground hover:bg-secondary"
                )}
              >
                <div className="w-full min-w-0">
                  {isSelected && (
                    <span className="ink-stamp inline-flex items-center gap-1 bg-primary text-primary-foreground px-1.5 py-0.5 text-[9px] leading-none rounded-sm mb-2">
                      <span aria-hidden="true">✓</span>
                      <span>Active</span>
                    </span>
                  )}
                  <span className="text-xs font-mono font-bold uppercase tracking-[0.08em] text-foreground block">
                    {p.name}
                  </span>
                  <span className="text-xs leading-snug mt-1 block font-sans font-medium text-foreground">
                    {p.desc}
                  </span>
                </div>
                <span className={cn(
                  "text-[10px] font-mono block mt-2.5 border-t-2 pt-1.5 uppercase tracking-[0.06em] font-semibold",
                  isSelected
                    ? "border-frame text-foreground"
                    : "border-border text-muted-foreground"
                )}>
                  {p.hint}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Step 2 Component ────────────────────────────────────────────────────────
type SubjectTypeBias = "theoretical" | "technical"

interface Step2SubjectTypeProps {
  subjectType: SubjectTypeBias
  setSubjectType: (val: SubjectTypeBias) => void
}

export function Step2SubjectType({ subjectType, setSubjectType }: Step2SubjectTypeProps) {
  return (
    <div className="space-y-8 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-status-success text-status-success-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          Step 2 of 5 · Subject Focus
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight flex flex-wrap items-center gap-1">
          <span>Calibrate Subject Bias Profile</span>
          <InfoToolbox content="Structural bias optimizes prompt directives: theoretical sets focus on deep prose, vocab tables, and conceptual clarity, while technical sets pre-seed code blocks, algorithmic comparisons, and detailed Mermaid diagrams." />
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Select the structural profile of this subject to adapt questions dynamically.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mt-6">
        {/* Theoretical Card */}
        <button
          type="button"
          aria-pressed={subjectType === "theoretical"}
          onClick={() => setSubjectType("theoretical")}
          className={cn(
            "flex-1 p-6 sm:p-8 text-left flex flex-col justify-between gap-5 cursor-pointer rounded-sm min-h-[200px] min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            subjectType === "theoretical"
              ? "ink-frame-sm border-status-success bg-status-success/10 text-foreground"
              : "ink-btn bg-card text-foreground hover:bg-secondary"
          )}
        >
          <div className="space-y-3 min-w-0">
            <span className={cn(
              "text-[10px] font-mono tracking-[0.12em] uppercase font-bold block",
              subjectType === "theoretical" ? "text-foreground" : "text-muted-foreground"
            )}>
              Reading & Concepts
            </span>
            <h4 className="font-serif font-black text-lg sm:text-xl tracking-tight text-foreground">
              Theoretical & Prose Focused
            </h4>
            <p className={cn(
              "text-xs sm:text-sm leading-relaxed font-sans mt-2",
              subjectType === "theoretical" ? "text-foreground" : "text-muted-foreground"
            )}>
              Optimized for descriptive fields, terminology dictionaries, conceptual analysis, and historical relationships. Restricts diagram clutter to maintain focus on literature, definitions, and prose structure.
            </p>
          </div>
          <div className={cn(
            "pt-3 border-t-2 flex items-center",
            subjectType === "theoretical" ? "border-status-success" : "border-border"
          )}>
            <span className={cn(
              "text-[10px] font-mono font-bold uppercase tracking-[0.14em]",
              subjectType === "theoretical"
                ? "ink-stamp bg-status-success text-status-success-foreground px-2.5 py-1 rounded-sm"
                : "text-foreground"
            )}>
              {subjectType === "theoretical" ? "✓ SELECTED PROFILE" : "SELECT THEORETICAL →"}
            </span>
          </div>
        </button>

        {/* Technical Card */}
        <button
          type="button"
          aria-pressed={subjectType === "technical"}
          onClick={() => setSubjectType("technical")}
          className={cn(
            "flex-1 p-6 sm:p-8 text-left flex flex-col justify-between gap-5 cursor-pointer rounded-sm min-h-[200px] min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            subjectType === "technical"
              ? "ink-frame-sm border-frame bg-primary/15 text-foreground"
              : "ink-btn bg-card text-foreground hover:bg-secondary"
          )}
        >
          <div className="space-y-3 min-w-0">
            <span className={cn(
              "text-[10px] font-mono tracking-[0.12em] uppercase font-bold block",
              subjectType === "technical" ? "text-foreground" : "text-muted-foreground"
            )}>
              Diagrams & Code
            </span>
            <h4 className="font-serif font-black text-lg sm:text-xl tracking-tight text-foreground">
              Technical & Analytical Focused
            </h4>
            <p className={cn(
              "text-xs sm:text-sm leading-relaxed font-sans mt-2",
              subjectType === "technical" ? "text-foreground" : "text-muted-foreground"
            )}>
              Optimized for programmatic and analytical subjects. Instructs the AI to pre-seed rich visual Mermaid flowcharts, code syntax styling, state machine transitions, and data comparisons for at least 60% of questions.
            </p>
          </div>
          <div className={cn(
            "pt-3 border-t-2 flex items-center",
            subjectType === "technical" ? "border-frame" : "border-border"
          )}>
            <span className={cn(
              "text-[10px] font-mono font-bold uppercase tracking-[0.14em]",
              subjectType === "technical"
                ? "ink-stamp bg-primary text-primary-foreground px-2.5 py-1 rounded-sm"
                : "text-foreground"
            )}>
              {subjectType === "technical" ? "✓ SELECTED PROFILE" : "SELECT TECHNICAL →"}
            </span>
          </div>
        </button>
      </div>
    </div>
  )
}

// ─── Step 3 Component ────────────────────────────────────────────────────────
interface Step3QuestionCountProps {
  questionCount: number
  setQuestionCount: (val: number) => void
  presetJustification: string
  onCustomPresetClick: (val: number) => void
}

export function Step3QuestionCount({
  questionCount,
  setQuestionCount,
  presetJustification,
  onCustomPresetClick,
}: Step3QuestionCountProps) {
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
          Step 3 of 5 · Question Volume
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight flex flex-wrap items-center gap-1">
          <span>Configure Question Count Threshold</span>
          <InfoToolbox content="Calibrating the question count enables custom learning session pacing. Larger pools provide absolute coverage, while smaller sets prevent learning fatigue." />
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Choose the volume of practice questions to generate.
        </p>
      </div>

      {/* Justification Box */}
      <div className="ink-frame-sm bg-card border-l-4 border-l-status-info p-4 flex items-start gap-3 rounded-sm">
        <span aria-hidden="true" className="text-status-info font-mono font-bold select-none text-sm mt-0.5 shrink-0">ℹ</span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-mono font-bold text-foreground uppercase tracking-[0.12em]">PRESET JUSTIFICATION</p>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-0.5 font-sans">
            {presetJustification}
          </p>
        </div>
      </div>

      {/* Question count input well */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 ink-frame-sm bg-surface-deep p-5 rounded-sm">
          <div className="flex flex-col min-w-0">
            <label htmlFor="wizard-count" className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase">
              Total Questions Volume
            </label>
            <span className="text-[10px] text-muted-foreground mt-0.5 font-mono uppercase font-bold tabular-nums">
              Min 1 — Max 500 questions
            </span>
          </div>
          <input
            id="wizard-count"
            type="number"
            min={1}
            max={500}
            value={questionCount}
            onChange={(e) => {
              setQuestionCount(Math.max(1, parseInt(e.target.value) || 0))
            }}
            className="w-full sm:w-36 ink-input px-4 py-2.5 text-center text-xl font-mono tabular-nums font-bold min-h-[44px] rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          />
        </div>

        {/* Preset quick buttons */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.12em] font-bold">Quick Presets:</span>
          <div className="flex items-center gap-2 flex-wrap">
            {[20, 40, 80, 120].map((num) => {
              const isSelected = questionCount === num
              return (
                <button
                  key={num}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onCustomPresetClick(num)}
                  className={cn(
                    "text-xs font-mono font-bold tabular-nums px-3.5 py-1.5 cursor-pointer rounded-sm min-h-[36px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    isSelected
                      ? "ink-btn-primary"
                      : "ink-btn bg-card text-foreground hover:bg-secondary"
                  )}
                >
                  {isSelected ? `✓ ${num} QS` : `${num} QS`}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Step 4 Component ────────────────────────────────────────────────────────
interface Step4PromptBuildProps {
  topic: string
  compiledPrompt: string
  promptCopied: boolean
  onCopyPrompt: (promptText: string) => void
  userMaterial: string
  setUserMaterial: (val: string) => void
  convertedMaterial: string
  setConvertedMaterial: React.Dispatch<React.SetStateAction<string>>
}

const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      resolve()
      return
    }
    const existing = document.querySelector(`script[src="${src}"]`)
    if (existing) {
      resolve()
      return
    }
    const script = document.createElement("script")
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`))
    document.head.appendChild(script)
  })
}

export function Step4PromptBuild({
  topic,
  compiledPrompt,
  promptCopied,
  onCopyPrompt,
  userMaterial,
  setUserMaterial,
  convertedMaterial,
  setConvertedMaterial,
}: Step4PromptBuildProps) {
  const [showManualPrompt, setShowManualPrompt] = React.useState(false)
  const [dragActive, setDragActive] = React.useState(false)
  const [isConverting, setIsConverting] = React.useState(false)
  const [conversionError, setConversionError] = React.useState<string | null>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const processUploadedFiles = React.useCallback(async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return

    setConversionError(null)
    setIsConverting(true)
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase()

        if (ext === ".txt" || ext === ".md") {
          // Read client-side
          await new Promise<void>((resolve) => {
            const reader = new FileReader()
            reader.onload = (event) => {
              const text = event.target?.result as string
              setConvertedMaterial((prev) => {
                const trimmed = prev.trim()
                return trimmed ? `${trimmed}\n\n${text}` : text
              })
              resolve()
            }
            reader.readAsText(file)
          })
        } else if (ext === ".pdf") {
          const arrayBuffer = await file.arrayBuffer()
          await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js")
          const pdfjsLib = (window as any).pdfjsLib
          if (!pdfjsLib) {
            throw new Error("PDF.js library failed to load.")
          }
          pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js"

          const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) })
          const pdf = await loadingTask.promise
          let fullText = ""

          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum)
            const textContent = await page.getTextContent()
            let lastY = -1
            let pageText = ""

            for (const item of textContent.items as any[]) {
              if (lastY !== -1 && Math.abs(item.transform[5] - lastY) > 5) {
                pageText += "\n"
              } else if (pageText.length > 0) {
                pageText += " "
              }
              pageText += item.str
              lastY = item.transform[5]
            }
            fullText += pageText + "\n"
          }

          setConvertedMaterial((prev) => {
            const trimmed = prev.trim()
            return trimmed ? `${trimmed}\n\n${fullText}` : fullText
          })
        } else if (ext === ".docx") {
          const arrayBuffer = await file.arrayBuffer()
          await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js")
          const mammoth = (window as any).mammoth
          if (!mammoth) {
            throw new Error("Mammoth library failed to load.")
          }
          const result = await mammoth.extractRawText({ arrayBuffer })
          const convertedText = result?.value || ""

          setConvertedMaterial((prev) => {
            const trimmed = prev.trim()
            return trimmed ? `${trimmed}\n\n${convertedText}` : convertedText
          })
        } else {
          setConversionError(`Unsupported file format "${ext}". Please upload PDF, DOCX, MD, or TXT.`)
        }
      }
    } catch (err: any) {
      logger.error("Error converting files:", err)
      setConversionError(`Conversion Failed: ${err.message || "An unknown error occurred during conversion."}`)
    } finally {
      setIsConverting(false)
    }
  }, [setConvertedMaterial])

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files) {
      processUploadedFiles(e.dataTransfer.files)
    }
  }, [processUploadedFiles])

  const handleFileChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processUploadedFiles(e.target.files)
    }
  }, [processUploadedFiles])

  const downloadStudyPackage = () => {
    if (!userMaterial.trim() && !convertedMaterial.trim()) return
    
    let bundledSourceMaterial = ""
    if (convertedMaterial.trim()) {
      bundledSourceMaterial += `--- DETECTED SOURCE MATERIAL (PARSED CLIENT-SIDE) ---\n${convertedMaterial.trim()}\n\n`
    }
    if (userMaterial.trim()) {
      bundledSourceMaterial += `--- EXPLICIT USER INSTRUCTIONS & STUDY NOTES ---\n${userMaterial.trim()}\n`
    }

    const packageText = `================================================================================
FINALIST STUDY MATERIAL GENERATION PACKAGE
================================================================================
INSTRUCTIONS FOR THE CHATBOT:
${compiledPrompt}

================================================================================
SOURCE STUDY MATERIAL & EXPLICIT NOTES:
================================================================================
${bundledSourceMaterial}
`
    const blob = new Blob([packageText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `TAKE_ME_TO_ANY_CHATBOT.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const hasMaterial = userMaterial.trim().length > 0 || convertedMaterial.trim().length > 0

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-status-success text-status-success-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          Step 4 of 5 · Copy Prompt & Run AI
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight flex flex-wrap items-center gap-1">
          <span>Copy Your Prompt & Launch an AI Bot</span>
          <InfoToolbox content="This packages our learning science prompt alongside your study materials so your AI bot can generate a complete study deck seamlessly." />
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Copy the prompt right away (or bundle your lecture notes below), then launch an AI assistant in Task or Thinking mode.
        </p>
      </div>

      {/* Prominent 1-Click Copy Prompt + AI Bot Launcher */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-label={promptCopied ? "Prompt copied to clipboard" : "Copy prompt to clipboard"}
            onClick={() => onCopyPrompt(compiledPrompt)}
            className={cn(
              "min-h-[44px] sm:min-h-[38px] text-xs font-mono px-5 py-2.5 rounded-sm cursor-pointer font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              promptCopied
                ? "ink-btn bg-status-success text-status-success-foreground"
                : "ink-btn-gold"
            )}
          >
            <span aria-live="polite">
              {promptCopied ? "✓ Prompt Copied!" : "Copy 1-Click AI Prompt"}
            </span>
          </button>
          <span className="text-xs font-sans text-muted-foreground">
            Then open a bot below, attach your notes if you have them, and click Continue to paste the reply.
          </span>
        </div>

        <AiBotLauncher />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Numbered Guide */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div className="p-5 ink-frame-sm bg-card rounded-sm">
            <h4 className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase border-b-2 border-frame pb-2.5 mb-3.5">
              Generation Pipeline
            </h4>
            
            <div className="space-y-4 text-xs leading-relaxed font-sans text-foreground">
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-sm border-2 border-frame bg-primary text-primary-foreground font-mono font-bold tabular-nums flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div className="min-w-0">
                  <span className="text-foreground font-bold block">Load Source Material</span>
                  <span className="text-muted-foreground">Drag files (.pdf, .docx) into the box on the right. We parse them securely client-side.</span>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-sm border-2 border-frame bg-primary text-primary-foreground font-mono font-bold tabular-nums flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div className="min-w-0">
                  <span className="text-foreground font-bold block">Add Explicit Instructions</span>
                  <span className="text-muted-foreground">Type custom guidelines, syllabus directions, or explicit prompts in the text box below.</span>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-sm border-2 border-frame bg-primary text-primary-foreground font-mono font-bold tabular-nums flex items-center justify-center shrink-0 text-[11px]">3</span>
                <div className="min-w-0">
                  <span className="text-foreground font-bold block">Download Generation Package</span>
                  <span className="text-muted-foreground">Download a single `.txt` file containing your parsed materials and custom instructions.</span>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-sm border-2 border-frame bg-primary text-primary-foreground font-mono font-bold tabular-nums flex items-center justify-center shrink-0 text-[11px]">4</span>
                <div className="min-w-0">
                  <span className="text-foreground font-bold block">Generate in Your AI Bot</span>
                  <span className="text-muted-foreground">
                    Upload the study bundle (or paste the copied prompt) into an AI assistant above — prefer Task / Thinking modes over plain chat — to generate your complete study deck.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 ink-frame-sm bg-card border-l-4 border-l-status-success rounded-sm">
            <p className="text-xs leading-relaxed text-foreground font-sans">
              <span className="text-status-success font-mono font-bold uppercase tracking-[0.08em] text-[11px] mr-1.5">
                <span aria-hidden="true">✓</span> Safe & Clean UX:
              </span>
              Your heavy converted PDF/Word files are stored efficiently in the wizard memory buffer, keeping the text box clear for your custom guidelines!
            </p>
          </div>
        </div>

        {/* Right Column: Path A material load zone */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div className="p-4 sm:p-6 ink-frame-sm bg-card rounded-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-foreground uppercase tracking-[0.12em] block">
                [PATH A] Drag Notes or Paste Study Material
              </span>
              <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1.5 select-none font-bold uppercase tracking-[0.08em]">
                <span aria-hidden="true">📂</span>
                <span>CLIENT-SIDE PARSING ACTIVE</span>
              </span>
            </div>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={cn(
                "border-2 border-dashed p-5 text-center rounded-sm transition-colors flex flex-col justify-center items-center min-h-[96px] relative focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
                dragActive || isConverting
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-frame bg-surface-deep hover:bg-secondary text-foreground"
              )}
            >
              {isConverting ? (
                <div role="status" aria-live="polite" className="flex items-center gap-3 py-1">
                  <div aria-hidden="true" className="w-4 h-4 border-2 border-foreground border-t-transparent rounded-full animate-spin shrink-0" />
                  <span className="text-xs text-foreground font-mono tracking-[0.1em] font-bold uppercase">
                    Converting study materials...
                  </span>
                </div>
              ) : (
                <>
                  <input
                    type="file"
                    id="material-upload"
                    aria-label="Upload study material files (.pdf, .docx, .md, .txt)"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    disabled={isConverting}
                    multiple
                  />
                  <span className="text-xs text-foreground font-sans font-medium">
                    Drag & Drop any notes files (.pdf, .docx, .md, .txt) here, or{" "}
                    <span className="text-foreground underline decoration-2 decoration-primary underline-offset-2 font-bold">
                      browse files
                    </span>
                  </span>
                </>
              )}
            </div>

            {conversionError && (
              <div
                role="alert"
                className="ink-frame-sm bg-card border-l-4 border-l-status-danger p-3 rounded-sm text-xs font-mono font-bold text-status-danger flex items-start justify-between gap-2 break-words"
              >
                <span className="flex items-start gap-2 min-w-0 flex-1">
                  <span aria-hidden="true" className="shrink-0">✕</span>
                  <span className="min-w-0 flex-1">{conversionError}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setConversionError(null)}
                  aria-label="Dismiss file conversion error"
                  className="shrink-0 text-foreground hover:bg-secondary px-1.5 py-0.5 rounded-sm border border-border cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            )}

            {/* Buffered files HUD display */}
            {convertedMaterial.trim() && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-2 border-frame bg-surface-deep text-xs text-foreground font-mono rounded-sm">
                <span className="flex items-center gap-1.5 select-none font-bold tabular-nums">
                  <span aria-hidden="true">📂</span>
                  <span>MEM-BUFFER: {new Blob([convertedMaterial]).size.toLocaleString()} bytes loaded</span>
                </span>
                <button
                  type="button"
                  onClick={() => setConvertedMaterial("")}
                  className="text-status-danger hover:bg-status-danger hover:text-status-danger-foreground px-2 py-0.5 border border-status-danger rounded-sm font-bold transition-colors text-[10px] uppercase cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  title="Clear all converted files"
                >
                  Clear Buffer [X]
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="pasted-notes" className="text-[10px] font-mono text-foreground uppercase tracking-[0.12em] font-bold block">
                Add Explicit Study Guidelines, Reference Rules, or Custom Instructions
              </label>
              <textarea
                id="pasted-notes"
                value={userMaterial}
                onChange={(e) => setUserMaterial(e.target.value)}
                placeholder="Enter specific instructions for the Socratic AI (e.g., 'Prioritize Chapter 4 terminology', 'Avoid code blocks in Section B', or paste additional explicit guidelines)..."
                className="w-full ink-input px-3.5 py-2.5 font-mono text-xs placeholder:text-muted-foreground min-h-[140px] resize-y rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              />
            </div>

            <button
              type="button"
              onClick={downloadStudyPackage}
              disabled={!hasMaterial}
              aria-disabled={!hasMaterial}
              className={cn(
                "w-full min-h-[44px] px-4 py-2.5 font-mono text-xs font-bold tracking-[0.12em] uppercase flex items-center justify-center gap-2 text-center leading-snug rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                hasMaterial
                  ? "ink-btn bg-status-success text-status-success-foreground hover:bg-status-success/90 cursor-pointer"
                  : "border-2 border-border bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              <span aria-hidden="true" className="shrink-0">↓</span>
              <span className="min-w-0 break-words">DOWNLOAD STUDY BUNDLE (<span className="break-all">TAKE_ME_TO_ANY_CHATBOT.txt</span>)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Accordion Path B: Manual Prompt Copy */}
      <div className="ink-frame-sm rounded-sm bg-card">
        <button
          type="button"
          aria-expanded={showManualPrompt}
          aria-controls="manual-prompt-panel"
          onClick={() => setShowManualPrompt((prev) => !prev)}
          className="w-full px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 hover:bg-secondary transition-colors text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
        >
          <span className="text-xs font-mono font-bold text-foreground uppercase tracking-[0.1em]">
            [PATH B] Expert Mode: Copy raw system prompt instructions directly
          </span>
          <span className="text-xs font-mono text-muted-foreground font-bold shrink-0">
            {showManualPrompt ? "CLOSE ▲" : "OPEN ▼"}
          </span>
        </button>

        {showManualPrompt && (
          <div id="manual-prompt-panel" className="p-4 sm:p-5 border-t-2 border-frame bg-background space-y-4 animate-slide-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.12em] font-bold">
                SYSTEM PROMPT DIRECTIVES
              </span>
              <button
                type="button"
                aria-label={promptCopied ? "Prompt copied to clipboard" : "Copy prompt to clipboard"}
                onClick={() => onCopyPrompt(compiledPrompt)}
                className={cn(
                  "text-xs font-mono px-4 py-1.5 rounded-sm cursor-pointer font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  promptCopied
                    ? "ink-btn bg-status-success text-status-success-foreground"
                    : "ink-btn-primary"
                )}
              >
                <span aria-live="polite">
                  {promptCopied ? "✓ COPIED" : "COPY PROMPT"}
                </span>
              </button>
            </div>
            <textarea
              readOnly
              value={compiledPrompt}
              aria-label="Raw compiled AI system prompt"
              className="w-full ink-input bg-surface-deep font-mono text-xs leading-relaxed p-3 text-foreground resize-none h-44 cursor-default rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            />
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Step 5 Component ────────────────────────────────────────────────────────
interface Step5LoadDataProps {
  json: string
  state: "idle" | "validating" | "valid" | "error" | "pasting" | "importing"
  isDragging: boolean
  onPaste: () => void
  onChange: (val: string) => void
  onDragOver: (e: DragEvent<HTMLDivElement>) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent<HTMLDivElement>) => void
  result: ValidationResult | null
  preview: FullSubjectData | null
  questionCount: number
  flashcardCount: number
  categories: string[]
  clipboardBlocked?: boolean
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>
}

export function Step5LoadData({
  json,
  state,
  isDragging,
  onPaste,
  onChange,
  onDragOver,
  onDragLeave,
  onDrop,
  result,
  preview,
  questionCount,
  flashcardCount,
  categories,
  clipboardBlocked,
  textareaRef,
}: Step5LoadDataProps) {
  return (
    <div className="space-y-8 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-status-success text-status-success-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          Step 5 of 5 · Paste AI Output
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight flex flex-wrap items-center gap-1">
          <span>Paste or Drop Your AI Study Deck</span>
          <InfoToolbox content="Upload your generated study deck. We run validation checks, counting questions and flashcards, and cross-matching terminology groups dynamically." />
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Paste the full reply from your AI assistant below, or drop a saved study deck file.
        </p>
      </div>

      <DropZoneSection
        heading="Step 5 — Paste AI Output"
        json={json}
        state={state}
        isDragging={isDragging}
        onPaste={onPaste}
        onChange={onChange}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        clipboardBlocked={clipboardBlocked}
        textareaRef={textareaRef}
      />

      <ValidationFeedbackSection
        state={state}
        result={result}
        preview={preview}
        questionCount={questionCount}
        flashcardCount={flashcardCount}
        categories={categories}
        json={json}
        onChange={onChange}
      />
    </div>
  )
}
