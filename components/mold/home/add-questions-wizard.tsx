"use client"

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react"
import { Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { parseSubjectJson, validateSubjectData, type ValidationResult } from "@/lib/subject-persistence"
import { formatLabel, type FullSubjectData } from "@/lib/mold-types"
import {
  StepContentType,
  StepStyleBias,
  StepCategoryFocus,
  type ContentTypeOption,
  type StyleBiasOption,
  type CategoryFocusOption,
} from "./add-questions-wizard-steps"
import {
  StepCopyPrompt,
  StepPasteMerge,
  type WizardValidationState,
} from "./add-questions-wizard-output"

interface AddQuestionsWizardProps {
  activeSubject: FullSubjectData
  onMerge: (mergedSubject: FullSubjectData) => void
  onCancel: () => void
}

const WIZARD_STEPS = [
  { num: 1, label: "Content Type" },
  { num: 2, label: "Pedagogical Style" },
  { num: 3, label: "Category Focus" },
  { num: 4, label: "Copy Prompt" },
  { num: 5, label: "Paste & Merge" },
] as const

const FOCUS_OUTLINE =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export function AddQuestionsWizard({
  activeSubject,
  onMerge,
  onCancel,
}: AddQuestionsWizardProps) {
  const modalRef = useRef<HTMLDivElement | null>(null)
  const backdropMouseDownRef = useRef(false)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // --- Wizard States ---
  const [step, setStep] = useState<number>(1)

  // Step 1: Content Type & Quantity
  const [contentType, setContentType] = useState<ContentTypeOption>("questions")
  const [questionCount, setQuestionCount] = useState<number>(15)
  const [flashcardCount, setFlashcardCount] = useState<number>(15)

  // Step 2: Style Bias
  const [styleBias, setStyleBias] = useState<StyleBiasOption>("balanced")

  // Step 3: Category Focus
  const [categoryFocus, setCategoryFocus] = useState<CategoryFocusOption>("all")

  // Get existing categories unique values
  const existingCategories = useMemo(() => {
    return Array.from(new Set(activeSubject.questions.map((q) => q.category)))
  }, [activeSubject.questions])

  const [selectedCategory, setSelectedCategory] = useState<string>(
    existingCategories[0] || ""
  )
  const [newCategoryName, setNewCategoryName] = useState<string>("")

  // Step 4: Copy Prompt
  const [promptCopied, setPromptCopied] = useState(false)

  // Step 5: Paste & Merge
  const [jsonInput, setJsonInput] = useState("")
  const [validationState, setValidationState] = useState<WizardValidationState>("idle")
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [parsedPreview, setParsedPreview] = useState<FullSubjectData | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  // Mount focus, restore focus on unmount, and Tab/Shift+Tab focus trap
  useEffect(() => {
    const el = modalRef.current
    if (!el) return

    const prevFocus = document.activeElement as HTMLElement | null
    el.focus()

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return

      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.tabIndex >= 0)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === el ||
          !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        last.focus()
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || !el.contains(document.activeElement))
      ) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleTab)
    return () => {
      document.removeEventListener("keydown", handleTab)
      if (prevFocus?.isConnected) prevFocus.focus()
    }
  }, [])

  // Capture-phase Escape so parent listeners do not race modal dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        onCancel()
      }
    }
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [onCancel])

  // --- Dynamic Prompt Builder ---
  const compiledPrompt = useMemo(() => {
    const categoriesContext = existingCategories.map((c) => `"${c}" (${formatLabel(c)})`).join(", ")

    let targetCategoryText = ""
    if (categoryFocus === "all") {
      targetCategoryText = `Spread the generated items across the existing categories: [${categoriesContext}].`
    } else if (categoryFocus === "existing" && selectedCategory) {
      targetCategoryText = `Focus all generated items strictly on the existing category: "${selectedCategory}" (${formatLabel(selectedCategory)}).`
    } else if (categoryFocus === "new" && newCategoryName.trim()) {
      const slug = newCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
      targetCategoryText = `Create and focus all generated items on a new category: "${slug}" (Display Name: "${newCategoryName}").`
    }

    const itemsToGenerate: string[] = []
    if (contentType === "questions" || contentType === "both") {
      itemsToGenerate.push(`EXACTLY ${questionCount} unique, high-quality questions (MCQ or TrueFalse format)`)
    }
    if (contentType === "flashcards" || contentType === "both") {
      itemsToGenerate.push(`EXACTLY ${flashcardCount} unique flashcards`)
    }

    const styleText = styleBias === "technical"
      ? `TECHNICAL/APPLIED FOCUS:\n- Prioritize technical, programming, mathematical, or algorithmic questions.\n- Embed code snippets (using <code> and <pre> tags) or trace data where applicable.\n- Generate valid Mermaid diagrams (flowcharts, sequence diagrams, etc.) for at least 40% of the questions.\n- Terminology definitions must be precise and formal.`
      : styleBias === "theoretical"
      ? `THEORETICAL/CONCEPTUAL FOCUS:\n- Focus on definitions, abstract relationships, core principles, and conceptual history/explanations.\n- Keep questions prose-focused. Restrict diagrams to simple mindmaps or conceptual flowcharts.\n- Explanations should explore the "why" and "how" of concepts in depth.`
      : `BALANCED FOCUS:\n- Provide a balanced mix of both theoretical definitions and technical application/scenarios.\n- Include code blocks or diagrams where helpful, but also ensure conceptual definitions are well represented.`

    return `You are a pedagogical expert and curriculum designer. You are generating supplementary study material to be MERGED into an existing course subject.

EXISTING SUBJECT CONTEXT:
- Subject Name: "${activeSubject.name}"
- Active Categories: [${categoriesContext}]

WHAT TO GENERATE:
Generate ${itemsToGenerate.join(" and ")}.
${targetCategoryText}

STYLE & PEDAGOGICAL BIAS:
${styleText}

PEDAGOGICAL INSTRUCTIONS (LearnLM Infused):
- Inspire Active Learning: Make questions scenario-based. Use Socratic hints ("hint" field) that guide the user's attention instead of giving the answer away.
- Deepen Metacognition: In the "explanation" field, detail why the correct answer is correct and why the alternatives are incorrect, highlighting common misconceptions.
- Manage Cognitive Load: Keep explanations, flashcard definitions, and questions concise, formatted with bullet points or clear typography.

JSON FORMAT CONTRACT:
Return ONLY a raw JSON object matching the following structure. Do not wrap it in markdown code block fences (no \`\`\`json), do not include any explanatory intro/outro text. Just return the raw JSON:

{
  ${contentType === "questions" || contentType === "both" ? `"questions": [
    {
      "id": "gen-q1",
      "type": "MCQ" or "TrueFalse",
      "difficulty": "Easy" or "Medium" or "Hard",
      "category": "category-slug-to-use",
      "question": "Question text (HTML tags like <b>, <code>, <pre> are supported)",
      "options": [
        { "label": "A", "text": "Option A" },
        { "label": "B", "text": "Option B" },
        { "label": "C", "text": "Option C" },
        { "label": "D", "text": "Option D" }
      ],
      "answer": "A",
      "explanation": "LearnLM explanation.",
      "hint": "Socratic nudge."
    }
  ],` : ""}
  ${contentType === "flashcards" || contentType === "both" ? `"flashcards": [
    {
      "id": "gen-f1",
      "term": "Concept Term",
      "definition": "Clear, concise definition",
      "category": "category-slug-to-use"
    }
  ],` : ""}
  "terminology": {
    "category-slug-to-use": [
      { "term": "Concept Term", "definition": "Clear, concise definition" }
    ]
  }
}

CRITICAL RULES:
- Use unique, kebab-case IDs starting with "gen-q-" or "gen-fc-" (e.g., "gen-q-1", "gen-fc-1").
- Terminology must contain definitions for all terms generated in flashcards or questions under their respective category slug.
- Double-check that all JSON formatting is correct. Escape backslashes as \\\\ (e.g. \\\\theta or \\\\n). Do not use unescaped backslashes inside JSON strings.
- Produce compact, minified, or single-line JSON if possible to save space.
`
  }, [contentType, questionCount, flashcardCount, styleBias, categoryFocus, selectedCategory, newCategoryName, activeSubject, existingCategories])

  // --- Copy Prompt to Clipboard ---
  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(compiledPrompt)
      setPromptCopied(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setPromptCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  // --- Validate Pasted JSON ---
  const validateJsonInput = useCallback((raw: string) => {
    if (!raw.trim()) {
      setValidationState("idle")
      setValidationResult(null)
      setParsedPreview(null)
      return
    }

    setValidationState("validating")

    // Defer parsing slightly to keep UI responsive
    requestAnimationFrame(() => {
      const parsed = parseSubjectJson(raw)
      if (parsed.parseError) {
        setValidationResult({ valid: false, errors: [parsed.parseError], warnings: [] })
        setValidationState("error")
        setParsedPreview(null)
        return
      }

      const validation = validateSubjectData(parsed.data)
      if (parsed.fixedWarnings && parsed.fixedWarnings.length > 0) {
        validation.warnings.push(...parsed.fixedWarnings)
      }

      setValidationResult(validation)
      setParsedPreview(validation.subject || (parsed.data as FullSubjectData))
      setValidationState(validation.valid ? "valid" : "error")
    })
  }, [])

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setJsonInput(value)
    validateJsonInput(value)
  }

  // --- Merge Action ---
  const handleConfirmMerge = () => {
    if (!parsedPreview) return

    const existingQuestions = [...activeSubject.questions]
    const existingFlashcards = [...(activeSubject.flashcards || [])]
    const existingTerminology = { ...(activeSubject.terminology || {}) }

    // Filter out the default placeholder question if questions weren't requested
    const incomingQuestions = parsedPreview.questions.filter(
      (q) => q.id !== "q-default-1"
    )
    const incomingFlashcards = parsedPreview.flashcards || []
    const incomingTerminology = parsedPreview.terminology || {}

    // Combine questions and resolve duplicate IDs
    const combinedQuestions = [...existingQuestions]
    const seenIds = new Set(existingQuestions.map((q) => q.id))

    const qCounterMap = new Map<string, number>()
    incomingQuestions.forEach((q) => {
      let finalId = q.id
      if (seenIds.has(finalId)) {
        let counter = qCounterMap.get(q.id) || 1
        while (true) {
          finalId = `${q.id}-gen-${counter}`
          if (!seenIds.has(finalId)) {
            qCounterMap.set(q.id, counter + 1)
            break
          }
          counter++
        }
      }
      seenIds.add(finalId)
      combinedQuestions.push({ ...q, id: finalId })
    })

    // Combine flashcards and resolve duplicate IDs
    const combinedFlashcards = [...existingFlashcards]
    const seenFcIds = new Set(existingFlashcards.map((f) => f.id))

    const fcCounterMap = new Map<string, number>()
    incomingFlashcards.forEach((f) => {
      let finalId = f.id
      if (seenFcIds.has(finalId)) {
        let counter = fcCounterMap.get(f.id) || 1
        while (true) {
          finalId = `${f.id}-gen-${counter}`
          if (!seenFcIds.has(finalId)) {
            fcCounterMap.set(f.id, counter + 1)
            break
          }
          counter++
        }
      }
      seenFcIds.add(finalId)
      combinedFlashcards.push({ ...f, id: finalId })
    })

    // Merge terminology
    Object.entries(incomingTerminology).forEach(([cat, entries]) => {
      if (!Array.isArray(entries)) return
      if (!existingTerminology[cat]) {
        existingTerminology[cat] = []
      }
      const existingTerms = new Set(existingTerminology[cat].map((e) => e.term.toLowerCase().trim()))
      entries.forEach((entry) => {
        if (typeof entry !== "object" || entry === null) return
        const t = entry.term || ""
        const d = entry.definition || ""
        if (t.trim() && !existingTerms.has(t.toLowerCase().trim())) {
          existingTerminology[cat].push({ term: t, definition: d })
        }
      })
    })

    // Sort questions and flashcards by category
    const existingCategoriesOrder = Array.from(new Set(existingQuestions.map((q) => q.category)))

    // ⚡ Bolt Optimization: Precompute category indices in an O(1) Map
    // instead of calling .indexOf() inside the O(N log N) sort loop.
    const catIndexMap = new Map<string, number>()
    existingCategoriesOrder.forEach((cat, idx) => catIndexMap.set(cat, idx))

    const catIndex = (cat: string) => {
      const idx = catIndexMap.get(cat)
      return idx === undefined ? Infinity : idx
    }

    combinedQuestions.sort((a, b) => catIndex(a.category) - catIndex(b.category))
    combinedFlashcards.sort((a, b) => catIndex(a.category) - catIndex(b.category))

    // Construct merged subject
    const mergedSubject: FullSubjectData = {
      ...activeSubject,
      questions: combinedQuestions,
      flashcards: combinedFlashcards,
      terminology: existingTerminology,
    }

    onMerge(mergedSubject)
  }

  const isNextDisabled = useMemo(() => {
    if (step === 3 && categoryFocus === "new" && !newCategoryName.trim()) {
      return true
    }
    if (step === 5 && (!parsedPreview || validationState !== "valid")) {
      return true
    }
    return false
  }, [step, categoryFocus, newCategoryName, parsedPreview, validationState])

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-questions-wizard-title"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && backdropMouseDownRef.current) onCancel()
        backdropMouseDownRef.current = false
      }}
      className="fixed inset-0 z-50 ink-modal-backdrop backdrop-blur-sm flex flex-col overflow-y-auto p-3 sm:p-4 animate-fade-in outline-none"
    >
      <div className="my-auto mx-auto w-full max-w-5xl h-[90vh] max-h-[90vh] min-h-0 flex flex-col gap-0 ink-frame tex-surface rounded-sm animate-slide-up">

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="min-w-0 flex-1">
            <span className="ink-stamp inline-flex items-center gap-1.5 bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm mb-2">
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{"// GENERATOR"}</span>
            </span>
            <h2
              id="add-questions-wizard-title"
              className="font-serif font-black text-xl sm:text-2xl text-foreground leading-tight"
            >
              Add Questions to Subject Wizard
            </h2>
            <p className="text-[11px] font-mono text-muted-foreground mt-1 tracking-[0.14em] uppercase tabular-nums">
              Step {step} of 5 — {WIZARD_STEPS[step - 1].label}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close wizard"
            title="Close wizard (Esc)"
            className={cn(
              "ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1.5 min-h-[36px] font-mono text-xs font-bold uppercase tracking-[0.12em] rounded-sm shrink-0 inline-flex items-center gap-1.5 cursor-pointer",
              FOCUS_OUTLINE
            )}
          >
            <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>ESC</span>
          </button>
        </div>

        {/* Progress Breadcrumbs */}
        <div className="px-4 py-3 sm:px-8 sm:py-3.5 border-b-2 border-frame bg-card shrink-0 overflow-x-auto">
          <ol
            aria-label="Add questions wizard steps"
            className="flex items-center gap-2 sm:gap-4 w-full justify-between sm:justify-start min-w-0"
          >
            {WIZARD_STEPS.map((s, idx) => {
              const isActive = step === s.num
              const isPast = step > s.num
              return (
                <React.Fragment key={s.num}>
                  <li
                    aria-current={isActive ? "step" : undefined}
                    className="flex items-center gap-2 select-none shrink-0"
                  >
                    <span
                      className={cn(
                        "w-6 h-6 rounded-sm flex items-center justify-center font-mono text-[11px] font-bold tabular-nums border-2 transition-colors shrink-0",
                        isActive
                          ? "border-frame bg-primary text-primary-foreground"
                          : isPast
                          ? "border-status-success bg-status-success text-status-success-foreground"
                          : "border-border bg-surface-deep text-muted-foreground"
                      )}
                    >
                      {isPast ? (
                        <>
                          <span aria-hidden="true">✓</span>
                          <span className="sr-only">Completed step {s.num}: </span>
                        </>
                      ) : (
                        s.num
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-mono uppercase hidden md:inline-block tracking-[0.12em]",
                        isActive
                          ? "text-foreground font-bold"
                          : isPast
                          ? "text-foreground font-semibold"
                          : "text-muted-foreground font-medium"
                      )}
                    >
                      {s.label}
                    </span>
                  </li>
                  {idx < WIZARD_STEPS.length - 1 && (
                    <li
                      aria-hidden="true"
                      className={cn(
                        "text-xs font-mono font-bold select-none hidden md:inline-block shrink-0",
                        isPast ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      →
                    </li>
                  )}
                </React.Fragment>
              )
            })}
          </ol>
        </div>

        {/* Modal Main Content Pane */}
        <div className="flex-1 px-4 py-5 sm:px-8 sm:py-6 md:px-10 md:py-7 overflow-y-auto min-h-0 bg-background">
          {step === 1 && (
            <StepContentType
              contentType={contentType}
              setContentType={setContentType}
              questionCount={questionCount}
              setQuestionCount={setQuestionCount}
              flashcardCount={flashcardCount}
              setFlashcardCount={setFlashcardCount}
            />
          )}

          {step === 2 && (
            <StepStyleBias styleBias={styleBias} setStyleBias={setStyleBias} />
          )}

          {step === 3 && (
            <StepCategoryFocus
              categoryFocus={categoryFocus}
              setCategoryFocus={setCategoryFocus}
              existingCategories={existingCategories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              newCategoryName={newCategoryName}
              setNewCategoryName={setNewCategoryName}
            />
          )}

          {step === 4 && (
            <StepCopyPrompt
              compiledPrompt={compiledPrompt}
              promptCopied={promptCopied}
              onCopyPrompt={handleCopyPrompt}
            />
          )}

          {step === 5 && (
            <StepPasteMerge
              jsonInput={jsonInput}
              onJsonChange={handleJsonChange}
              validationState={validationState}
              validationResult={validationResult}
              parsedPreview={parsedPreview}
            />
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5 border-t-2 border-frame bg-surface-deep shrink-0">
          {step === 1 ? (
            <button
              type="button"
              onClick={onCancel}
              className={cn(
                "ink-btn bg-card text-foreground hover:bg-secondary text-xs font-mono font-bold uppercase tracking-[0.14em] px-5 py-2.5 rounded-sm min-h-[44px] cursor-pointer",
                FOCUS_OUTLINE
              )}
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((prev) => prev - 1)}
              className={cn(
                "ink-btn bg-card text-foreground hover:bg-secondary text-xs font-mono font-bold uppercase tracking-[0.14em] px-5 py-2.5 rounded-sm min-h-[44px] cursor-pointer",
                FOCUS_OUTLINE
              )}
            >
              ← BACK
            </button>
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => prev + 1)}
              disabled={isNextDisabled}
              aria-busy={validationState === "validating"}
              className={cn(
                "text-xs font-mono px-6 py-2.5 font-bold tracking-[0.14em] uppercase min-h-[44px] rounded-sm",
                FOCUS_OUTLINE,
                isNextDisabled
                  ? "border-2 border-border bg-muted text-muted-foreground cursor-not-allowed"
                  : "ink-btn-primary cursor-pointer"
              )}
            >
              CONTINUE →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmMerge}
              disabled={isNextDisabled}
              aria-busy={validationState === "validating"}
              className={cn(
                "text-xs font-mono px-6 py-2.5 font-bold tracking-[0.14em] uppercase min-h-[44px] rounded-sm",
                FOCUS_OUTLINE,
                isNextDisabled
                  ? "border-2 border-border bg-muted text-muted-foreground cursor-not-allowed"
                  : "ink-btn bg-status-success text-status-success-foreground hover:bg-status-success/90 cursor-pointer"
              )}
            >
              {validationState === "validating" ? "VALIDATING..." : "MERGE & SAVE"}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
