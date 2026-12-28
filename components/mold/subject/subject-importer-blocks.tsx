import React, { useState, useMemo, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { StatChip } from "@/components/mold/subject/subject-importer-components"
import type { FullSubjectData } from "@/lib/mold-types"
import type { ValidationResult } from "@/lib/subject-persistence"
import type { ImporterState } from "./subject-importer"
import {
  SubjectPromptBuilder,
  PEDAGOGICAL_PRESETS,
  type PersonaType,
  type ScaffoldingType,
  type FormatOption,
} from "@/lib/prompt-builder"

interface AIPromptSectionProps {
  promptCopied: boolean
  onCopyPrompt: (promptText: string) => void
}

export function AIPromptSection({ promptCopied, onCopyPrompt }: AIPromptSectionProps) {
  const [topic, setTopic] = useState("")
  const [selectedPreset, setSelectedPreset] = useState<string>("finals_prep")
  const [persona, setPersona] = useState<PersonaType>("designer")
  const [scaffolding, setScaffolding] = useState<ScaffoldingType[]>(["metacognitive", "cognitive_load"])
  const [formats, setFormats] = useState<FormatOption[]>(["html", "diagrams"])
  const [questionCount, setQuestionCount] = useState(30)
  const [useReferenceBank, setUseReferenceBank] = useState(true)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showRawPrompt, setShowRawPrompt] = useState(false)

  // ── Apply Preset ────────────────────────────────────────────────────────────
  const handlePresetSelect = (presetId: string) => {
    setSelectedPreset(presetId)
    if (presetId === "custom") return

    const preset = PEDAGOGICAL_PRESETS.find((p) => p.id === presetId)
    if (preset) {
      setPersona(preset.config.persona)
      setScaffolding(preset.config.scaffolding)
      setFormats(preset.config.formats)
      setQuestionCount(preset.config.questionCount)
      setUseReferenceBank(preset.config.useReferenceBank)
    }
  }

  // ── Custom Option Modifiers ──────────────────────────────────────────────────
  const handlePersonaChange = (newPersona: PersonaType) => {
    setPersona(newPersona)
    setSelectedPreset("custom")
  }

  const handleScaffoldingToggle = (type: ScaffoldingType) => {
    setSelectedPreset("custom")
    setScaffolding((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  const handleFormatToggle = (option: FormatOption) => {
    setSelectedPreset("custom")
    setFormats((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]
    )
  }

  // ── Build Prompt Live using Builder Pattern ─────────────────────────────────
  const compiledPrompt = useMemo(() => {
    const builder = new SubjectPromptBuilder()
    builder.setTopic(topic || "[YOUR TOPIC HERE]")
    builder.setPersona(persona)
    builder.setQuestionCount(questionCount)
    builder.setUseReferenceBank(useReferenceBank)

    builder.toggleScaffolding("socratic_nudge", scaffolding.includes("socratic_nudge"))
    builder.toggleScaffolding("metacognitive", scaffolding.includes("metacognitive"))
    builder.toggleScaffolding("cognitive_load", scaffolding.includes("cognitive_load"))

    builder.toggleFormat("diagrams", formats.includes("diagrams"))
    builder.toggleFormat("html", formats.includes("html"))

    return builder.build()
  }, [topic, persona, scaffolding, formats, questionCount, useReferenceBank])

  // Get active preset's hint message
  const activePresetHint = useMemo(() => {
    if (selectedPreset === "custom") {
      return "Custom configuration: select your preferred persona and pedagogical blocks below."
    }
    return PEDAGOGICAL_PRESETS.find((p) => p.id === selectedPreset)?.hint || ""
  }, [selectedPreset])

  return (
    <div className="flex flex-col gap-3 rounded-sm ink-frame-sm bg-card p-4">
      {/* Header and Title */}
      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-mono font-bold tracking-[0.12em] uppercase text-foreground">
          Step 1 — Build Pedagogical Prompt
        </h3>
        <p className="text-xs text-muted-foreground font-sans leading-normal">
          Customize standard-aligned system prompts optimized with Google's <strong className="text-foreground">LearnLM</strong> learning science rules.
        </p>
      </div>

      {/* 1. Configuration Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1">
        {/* Subject Topic Input */}
        <div className="flex flex-col gap-1.5 sm:col-span-2 min-w-0">
          <label
            htmlFor="prompt-topic"
            className="text-[10px] font-mono font-bold tracking-[0.12em] text-foreground uppercase flex flex-wrap items-center justify-between gap-1"
          >
            <span>1. Topic / Domain</span>
            <span className="text-[10px] text-muted-foreground lowercase tracking-normal font-normal">
              * injects theme automatically
            </span>
          </label>
          <input
            id="prompt-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="E.g., World War II, Data Structures, Human Anatomy..."
            className="w-full ink-input px-3 py-2 text-xs font-mono placeholder:text-muted-foreground rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          />
        </div>

        {/* Question Count Input */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor="prompt-count"
            className="text-[10px] font-mono font-bold tracking-[0.12em] text-foreground uppercase flex flex-wrap items-center justify-between gap-1"
          >
            <span>Questions</span>
            <span className="text-[10px] text-muted-foreground font-mono lowercase font-normal">
              threshold
            </span>
          </label>
          <input
            id="prompt-count"
            type="number"
            min={1}
            max={500}
            value={questionCount}
            onChange={(e) => {
              setQuestionCount(Math.max(1, parseInt(e.target.value) || 0))
              setSelectedPreset("custom")
            }}
            className="w-full ink-input px-3 py-2 text-xs font-mono tabular-nums rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          />
          {/* Question Count presets buttons */}
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {[20, 40, 80, 120].map((num) => {
              const isSelected = questionCount === num
              return (
                <button
                  key={num}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setQuestionCount(num)
                    setSelectedPreset("custom")
                  }}
                  className={cn(
                    "text-[10px] font-mono font-bold tabular-nums px-2 py-0.5 rounded-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    isSelected
                      ? "ink-btn-primary"
                      : "ink-btn bg-card text-foreground hover:bg-secondary"
                  )}
                >
                  {num}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Reference Syllabus Checkbox Toggle */}
      <div className="bg-surface-deep border-2 border-border p-2.5 rounded-sm flex items-start gap-2.5">
        <input
          id="prompt-ref-bank"
          type="checkbox"
          checked={useReferenceBank}
          onChange={(e) => {
            setUseReferenceBank(e.target.checked)
            setSelectedPreset("custom")
          }}
          className="accent-primary mt-0.5 w-3.5 h-3.5 shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        />
        <label
          htmlFor="prompt-ref-bank"
          className="flex flex-col cursor-pointer text-left min-w-0"
        >
          <span className="text-[10px] font-mono font-bold uppercase text-foreground leading-tight tracking-[0.08em]">
            Align with Attached Question Bank / Syllabus
          </span>
          <span className="text-[10px] font-mono text-muted-foreground leading-normal mt-0.5">
            AI strictly mirrors your attached documents, mapping their unique concepts, structures, and formatting details to our JSON schema.
          </span>
        </label>
      </div>

      {/* 2. Preset Selector */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-foreground uppercase">
          2. Select Study Preset
        </span>
        <div
          role="radiogroup"
          aria-label="Pedagogical Presets"
          className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-2"
        >
          {PEDAGOGICAL_PRESETS.map((p) => {
            const isSelected = selectedPreset === p.id
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handlePresetSelect(p.id)}
                className={cn(
                  "flex flex-col text-left p-2.5 rounded-sm relative cursor-pointer min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  isSelected
                    ? "ink-frame-sm bg-primary/15 text-foreground"
                    : "ink-btn bg-card text-foreground hover:bg-secondary"
                )}
              >
                <span className="text-xs font-mono font-bold text-foreground">
                  {isSelected ? `✓ ${p.name}` : p.name}
                </span>
                <span className={cn(
                  "text-[10px] leading-tight mt-1 font-sans",
                  isSelected ? "text-foreground" : "text-muted-foreground"
                )}>
                  {p.description}
                </span>
              </button>
            )
          })}
          <button
            type="button"
            role="radio"
            aria-checked={selectedPreset === "custom"}
            onClick={() => handlePresetSelect("custom")}
            className={cn(
              "flex flex-col text-left p-2.5 rounded-sm relative cursor-pointer min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              selectedPreset === "custom"
                ? "ink-frame-sm bg-primary/15 text-foreground"
                : "ink-btn bg-card text-foreground hover:bg-secondary"
            )}
          >
            <span className="text-xs font-mono font-bold text-foreground">
              {selectedPreset === "custom" ? "✓ Custom Blocks" : "Custom Blocks"}
            </span>
            <span className={cn(
              "text-[10px] leading-tight mt-1 font-sans",
              selectedPreset === "custom" ? "text-foreground" : "text-muted-foreground"
            )}>
              Toggle custom pedagogical rules.
            </span>
          </button>
        </div>

        {/* Preset Description / Hint */}
        <div className="rounded-sm border-2 border-border border-l-4 border-l-status-info bg-surface-deep px-3 py-2 mt-0.5">
          <p className="text-xs text-foreground font-sans leading-relaxed flex items-start gap-2">
            <span aria-hidden="true" className="text-status-info font-mono font-bold select-none shrink-0">ℹ</span>
            <span className="min-w-0 flex-1">{activePresetHint}</span>
          </p>
        </div>
      </div>

      {/* Collapsible Advanced Customization Section */}
      <div className="border-t-2 border-border pt-2.5">
        <button
          type="button"
          aria-expanded={showAdvanced}
          aria-controls="importer-advanced-blocks"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="flex items-center gap-1 text-[10px] font-mono font-bold text-foreground hover:bg-secondary tracking-[0.12em] uppercase transition-colors rounded-sm px-2 py-1 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <span>{showAdvanced ? "▼ Hide" : "▶ Show"} Advanced Pedagogical Blocks</span>
        </button>

        {showAdvanced && (
          <div
            id="importer-advanced-blocks"
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3 p-3.5 bg-surface-deep border-2 border-border rounded-sm animate-slide-up"
          >
            {/* Persona Block */}
            <fieldset className="flex flex-col gap-2">
              <legend className="text-[10px] font-mono font-bold text-foreground tracking-[0.12em] uppercase">
                A. AI Persona
              </legend>
              <div className="flex flex-col gap-1.5">
                {[
                  { id: "socratic", name: "Socratic Tutor", desc: "Warm Socratic guides" },
                  { id: "designer", name: "Curriculum Expert", desc: "Critical thinking priority" },
                  { id: "explorer", name: "Concept Explorer", desc: "Analogy-focused explorer" },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={cn(
                      "flex items-center gap-2 text-xs cursor-pointer transition-colors",
                      persona === item.id ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <input
                      type="radio"
                      name="persona-selection"
                      checked={persona === item.id}
                      onChange={() => handlePersonaChange(item.id as PersonaType)}
                      className="accent-primary shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                    />
                    <span className="flex flex-col min-w-0">
                      <span>{item.name}</span>
                      <span className="text-[10px] font-mono text-muted-foreground font-normal leading-tight mt-0.5">
                        {item.desc}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Scaffolding Logic Group */}
            <fieldset className="flex flex-col gap-2">
              <legend className="text-[10px] font-mono font-bold text-foreground tracking-[0.12em] uppercase">
                B. Learning Science Rules
              </legend>
              <div className="flex flex-col gap-2">
                {[
                  {
                    id: "socratic_nudge",
                    name: "Socratic Nudges",
                    desc: "Hints guide instead of telling solutions",
                  },
                  {
                    id: "metacognitive",
                    name: "Metacognitive Explanations",
                    desc: "Details why correct & logical distractors",
                  },
                  {
                    id: "cognitive_load",
                    name: "Manage Cognitive Load",
                    desc: "Shorter sentences & simple vocabulary",
                  },
                ].map((item) => {
                  const isChecked = scaffolding.includes(item.id as ScaffoldingType)
                  return (
                    <label
                      key={item.id}
                      className={cn(
                        "flex items-start gap-2 text-xs cursor-pointer transition-colors",
                        isChecked ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleScaffoldingToggle(item.id as ScaffoldingType)}
                        className="accent-primary mt-0.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                      />
                      <span className="flex flex-col min-w-0">
                        <span>{item.name}</span>
                        <span className="text-[10px] font-mono text-muted-foreground font-normal leading-tight mt-0.5">
                          {item.desc}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {/* Format Toggles */}
            <fieldset className="flex flex-col gap-2">
              <legend className="text-[10px] font-mono font-bold text-foreground tracking-[0.12em] uppercase">
                C. Formatting & Visuals
              </legend>
              <div className="flex flex-col gap-2">
                {[
                  {
                    id: "diagrams",
                    name: "Mermaid Diagrams",
                    desc: "Generates flowcharts & state diagrams",
                  },
                  {
                    id: "html",
                    name: "HTML Rich Text",
                    desc: "Allows HTML codes & styling in questions",
                  },
                ].map((item) => {
                  const isChecked = formats.includes(item.id as FormatOption)
                  return (
                    <label
                      key={item.id}
                      className={cn(
                        "flex items-start gap-2 text-xs cursor-pointer transition-colors",
                        isChecked ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleFormatToggle(item.id as FormatOption)}
                        className="accent-primary mt-0.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                      />
                      <span className="flex flex-col min-w-0">
                        <span>{item.name}</span>
                        <span className="text-[10px] font-mono text-muted-foreground font-normal leading-tight mt-0.5">
                          {item.desc}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </div>
        )}
      </div>

      {/* Copy CTA Button and Live Code Drawer */}
      <div className="flex flex-col gap-2 border-t-2 border-border pt-3 mt-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            aria-expanded={showRawPrompt}
            aria-controls="importer-raw-prompt-box"
            onClick={() => setShowRawPrompt((prev) => !prev)}
            className="text-[10px] font-mono font-bold text-foreground hover:bg-secondary tracking-[0.12em] uppercase transition-colors rounded-sm px-2 py-1 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {showRawPrompt ? "[-] Hide Raw Prompt" : "[+] Show Raw Prompt"}
          </button>

          <button
            type="button"
            onClick={() => onCopyPrompt(compiledPrompt)}
            title="Copy customized pedagogical prompt"
            className={cn(
              "text-xs font-mono font-bold tracking-[0.12em] uppercase px-4 py-2 rounded-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              promptCopied
                ? "ink-btn bg-status-success text-status-success-foreground"
                : "ink-btn-primary"
            )}
          >
            <span aria-live="polite">
              {promptCopied ? "✓ Copied to Clipboard" : "Copy Custom Prompt"}
            </span>
          </button>
        </div>

        {/* scrollable prompt box */}
        {showRawPrompt && (
          <div
            id="importer-raw-prompt-box"
            className="relative rounded-sm border-2 border-border bg-surface-deep p-3 animate-slide-up overflow-x-auto"
          >
            <textarea
              readOnly
              value={compiledPrompt}
              aria-label="Compiled AI system instructions prompt"
              className="w-full bg-transparent font-mono text-xs leading-relaxed p-0 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground resize-none h-44 cursor-default"
            />
          </div>
        )}
      </div>
    </div>
  )
}

export interface DropZoneSectionProps {
  heading?: string
  json: string
  state: ImporterState
  isDragging: boolean
  onPaste: () => void
  onChange: (value: string) => void
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void
  onDragLeave: () => void
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void
  clipboardBlocked?: boolean
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>
}

export function DropZoneSection({
  heading = "Step 2 — Paste JSON",
  json,
  state,
  isDragging,
  onPaste,
  onChange,
  onDragOver,
  onDragLeave,
  onDrop,
  clipboardBlocked = false,
  textareaRef,
}: DropZoneSectionProps) {
  const [isFocused, setIsFocused] = useState(false)
  const localRef = useRef<HTMLTextAreaElement | null>(null)
  const effectiveRef = textareaRef || localRef

  const handleNativePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData?.getData("text")
    if (text) {
      e.preventDefault()
      onChange(text)
    }
  }

  const handleBoxClick = () => {
    effectiveRef.current?.focus()
  }

  const handlePasteButtonClick = () => {
    if (clipboardBlocked) {
      effectiveRef.current?.focus()
    } else {
      onPaste()
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-mono font-bold text-foreground tracking-[0.12em] uppercase">
          {heading}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePasteButtonClick}
            disabled={state === "pasting"}
            aria-busy={state === "pasting"}
            title={
              state === "pasting"
                ? "Currently pasting data..."
                : clipboardBlocked
                ? "Clipboard permission is blocked in your browser. Click here to focus and press Ctrl+V"
                : "Paste JSON from clipboard"
            }
            className={cn(
              "text-xs font-mono px-5 py-2.5 rounded-sm font-bold tracking-[0.14em] uppercase min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              state === "pasting"
                ? "border-2 border-frame bg-muted text-muted-foreground cursor-wait"
                : clipboardBlocked
                ? "ink-btn bg-card text-foreground border-status-warning hover:bg-secondary cursor-pointer"
                : "ink-btn-primary cursor-pointer"
            )}
          >
            {state === "pasting" ? "PASTE..." : clipboardBlocked ? "Paste (Ctrl+V)" : "Paste"}
          </button>
        </div>
      </div>
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onPaste={handleNativePaste}
        onClick={handleBoxClick}
        className={cn(
          "relative rounded-sm border-2 border-dashed p-5 sm:p-6 min-h-[200px] transition-colors flex flex-col items-center justify-center bg-card cursor-text focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
          isDragging
            ? "border-primary bg-primary/15"
            : state === "valid"
            ? "border-status-success bg-status-success/10"
            : state === "error"
            ? "border-status-danger bg-status-danger/10"
            : isFocused
            ? "border-frame bg-surface-deep"
            : "border-frame hover:bg-surface-deep"
        )}
      >
        <textarea
          ref={effectiveRef}
          value={json}
          aria-label="Paste JSON subject data here"
          {...(state === "error" ? { "aria-invalid": "true" as const } : {})}
          onChange={(e) => onChange(e.target.value)}
          onPaste={handleNativePaste}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Paste raw JSON here (Ctrl+V / Cmd+V)..."
          spellCheck={false}
          className={cn(
            "w-full bg-transparent font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none resize-none h-56 leading-relaxed",
            !json && !isFocused ? "opacity-0 pointer-events-none" : "opacity-100 relative z-10"
          )}
        />

        {!json && !isFocused && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none select-none">
            <svg
              aria-hidden="true"
              className="w-8 h-8 text-foreground mb-2 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
            </svg>
            <p className="text-xs font-mono text-foreground font-bold tracking-[0.12em] uppercase mb-1">
              DRAG & DROP OR CLICK TO PASTE JSON
            </p>
            <p className="text-xs font-sans text-muted-foreground max-w-sm leading-relaxed">
              Drop a subject{" "}
              <code className="text-foreground bg-surface-deep px-1 py-0.5 border border-border rounded-sm font-mono font-bold">
                .json
              </code>{" "}
              file here, click anywhere to type, or press{" "}
              <kbd className="px-1.5 py-0.5 border-2 border-frame bg-surface-deep text-foreground font-mono text-[10px] font-bold rounded-sm">
                Ctrl+V
              </kbd>{" "}
              /{" "}
              <kbd className="px-1.5 py-0.5 border-2 border-frame bg-surface-deep text-foreground font-mono text-[10px] font-bold rounded-sm">
                ⌘V
              </kbd>{" "}
              to paste directly.
            </p>
            {clipboardBlocked && (
              <p
                role="status"
                className="text-xs font-mono font-bold text-status-warning mt-3 bg-card border-2 border-status-warning border-l-4 px-2.5 py-1.5 rounded-sm flex items-start gap-1.5 text-left max-w-md"
              >
                <span aria-hidden="true" className="shrink-0">⚠</span>
                <span>Clipboard permission is blocked in your browser. Click here and use Ctrl+V to paste manually.</span>
              </p>
            )}
          </div>
        )}

        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center rounded-sm border-2 border-dashed border-frame bg-primary/15 pointer-events-none z-20">
            <span className="ink-stamp bg-primary text-primary-foreground px-3 py-1.5 text-sm rounded-sm">
              DROP FILE TO LOAD
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export interface ValidationFeedbackSectionProps {
  state: ImporterState
  result: ValidationResult | null
  preview: FullSubjectData | null
  questionCount: number
  flashcardCount: number
  categories: string[]
  json: string
  onChange: (value: string) => void
}

export function ValidationFeedbackSection({
  state,
  result,
  preview,
  questionCount,
  flashcardCount,
  categories,
  json,
  onChange,
}: ValidationFeedbackSectionProps) {
  const feedbackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if ((state !== "error" && state !== "valid") || !feedbackRef.current) return
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    feedbackRef.current.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "nearest",
    })
  }, [state, result])

  // 1. Position-based parsing error extractor
  const parseErrorInfo = useMemo(() => {
    if (!result || result.valid || result.errors.length === 0) return null
    const firstErr = result.errors[0]
    if (!firstErr.includes("JSON parse error")) return null

    // Extract position
    const posMatch = firstErr.match(/at position (\d+)/)
    if (!posMatch) return { message: firstErr, position: -1, snippet: "", arrow: "" }

    const pos = parseInt(posMatch[1])
    if (isNaN(pos) || pos < 0 || pos > json.length) {
      return { message: firstErr, position: -1, snippet: "", arrow: "" }
    }

    const start = Math.max(0, pos - 40)
    const end = Math.min(json.length, pos + 40)
    const snippet = json.slice(start, end)
    const arrow = " ".repeat(pos - start) + "▲ ERROR LOCATION"

    return { message: firstErr, position: pos, snippet, arrow }
  }, [result, json])

  return (
    <div ref={feedbackRef} className="flex flex-col gap-4">
      {state === "error" && result && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-sm ink-frame-sm bg-card border-status-danger border-l-4 p-4 animate-slide-up"
        >
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold text-status-danger tracking-[0.1em] uppercase flex items-center gap-2">
              <span aria-hidden="true">✕</span>
              <span>
                Validation Failed — {result.errors.length} error{result.errors.length !== 1 ? "s" : ""}
              </span>
            </p>
            <p className="text-xs text-muted-foreground leading-normal font-sans">
              Review schema errors below. Use the automated parser diagnostics to resolve issues.
            </p>
          </div>

          {/* Standard Errors List */}
          <ul className="flex flex-col gap-1.5 border-b-2 border-border pb-3">
            {result.errors.map((err: string, i: number) => (
              <li key={i} className="text-xs text-foreground leading-relaxed flex gap-2 break-words">
                <span className="font-mono shrink-0 text-status-danger font-bold tabular-nums">{i + 1}.</span>
                <span className="min-w-0 flex-1">{err}</span>
              </li>
            ))}
          </ul>

          {/* Diagnostics & Snippet Extractor */}
          {parseErrorInfo && parseErrorInfo.snippet && (
            <div className="space-y-2 min-w-0">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.12em] font-bold block">
                Error Context Specimen (around position {parseErrorInfo.position}):
              </span>
              <pre className="p-3 bg-surface-deep border-2 border-border text-[11px] font-mono text-foreground rounded-sm overflow-x-auto whitespace-pre">
                <code>
                  {parseErrorInfo.snippet}
                  {"\n"}
                  <span className="text-status-danger font-bold">{parseErrorInfo.arrow}</span>
                </code>
              </pre>
            </div>
          )}
        </div>
      )}

      {result?.warnings && result.warnings.length > 0 && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-sm ink-frame-sm bg-card border-status-warning border-l-4 p-4 animate-slide-up"
        >
          <p className="text-xs font-mono font-bold text-status-warning tracking-[0.1em] uppercase flex items-center gap-2">
            <span aria-hidden="true">⚠</span>
            <span>
              Recovery Warning — {result.warnings.length} Automated Fix{result.warnings.length !== 1 ? "es" : ""} / Adjustment{result.warnings.length !== 1 ? "s" : ""} Applied
            </span>
          </p>
          <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
            {result.warnings.map((w: string, i: number) => (
              <p key={i} className="text-xs text-foreground leading-relaxed flex gap-2 items-start break-words">
                <span aria-hidden="true" className="text-status-warning font-mono font-bold shrink-0 select-none">!</span>
                <span className="min-w-0 flex-1">{w}</span>
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Preview card */}
      {state === "valid" && preview && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-sm ink-frame-sm bg-card border-status-success border-l-4 p-4 animate-slide-up"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-mono font-bold text-status-success tracking-[0.12em] uppercase mb-1 flex items-center gap-1.5">
                <span aria-hidden="true">✓</span>
                <span>Valid — Ready to import</span>
              </p>
              <p className="font-serif font-black text-lg text-foreground leading-snug">{preview.name}</p>
              <p className="text-xs sm:text-sm font-sans text-muted-foreground mt-0.5">{preview.config.description}</p>
            </div>
            <span className="shrink-0 ink-stamp text-[10px] px-2.5 py-1 rounded-sm bg-status-success text-status-success-foreground break-all">
              {preview.id}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatChip label="Questions" value={questionCount} />
            <StatChip label="Flashcards" value={flashcardCount} />
            <StatChip label="Categories" value={categories.length} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat: string) => (
              <span
                key={cat}
                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm border-2 border-border bg-surface-deep text-foreground"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
