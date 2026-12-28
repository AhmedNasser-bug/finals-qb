"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { formatLabel } from "@/lib/mold-types"

export type ContentTypeOption = "questions" | "flashcards" | "both"
export type StyleBiasOption = "theoretical" | "technical" | "balanced"
export type CategoryFocusOption = "all" | "existing" | "new"

const CONTENT_TYPE_OPTIONS: ReadonlyArray<{
  id: ContentTypeOption
  name: string
  desc: string
}> = [
  { id: "questions", name: "Questions Only", desc: "MCQ & TrueFalse sets" },
  { id: "flashcards", name: "Flashcards Only", desc: "Key concept definitions" },
  { id: "both", name: "Both Sets", desc: "Unified study collection" },
]

const STYLE_BIAS_OPTIONS: ReadonlyArray<{
  id: StyleBiasOption
  tag: string
  title: string
  desc: string
  tone: "success" | "primary"
}> = [
  {
    id: "theoretical",
    tag: "BIAS: THEORETICAL",
    title: "Theoretical & Conceptual",
    desc: 'Ideal for definitions, logical relationships, historical context, and explaining "how" and "why" through explanatory prose.',
    tone: "success",
  },
  {
    id: "technical",
    tag: "BIAS: ANALYTICAL_CODE",
    title: "Technical & Applied Code",
    desc: "Instructs the AI to embed programming syntax, HTML trace tables, calculations, and Mermaid flowcharts or sequence diagrams.",
    tone: "primary",
  },
  {
    id: "balanced",
    tag: "BIAS: BALANCED_MIX",
    title: "Balanced Distribution",
    desc: "A uniform mixture of algorithmic application, code blocks, visual flowcharts, and theoretical/prose concepts.",
    tone: "primary",
  },
]

const CATEGORY_FOCUS_OPTIONS: ReadonlyArray<{
  id: CategoryFocusOption
  name: string
  desc: string
}> = [
  { id: "all", name: "All Categories", desc: "Distribute generated items across current categories" },
  { id: "existing", name: "Existing Category", desc: "Focus strictly on a single category selected below" },
  { id: "new", name: "New Category", desc: "Create a brand new category slug and display name" },
]

const FOCUS_OUTLINE =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

function toCategorySlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

interface StepContentTypeProps {
  contentType: ContentTypeOption
  setContentType: (val: ContentTypeOption) => void
  questionCount: number
  setQuestionCount: (val: number) => void
  flashcardCount: number
  setFlashcardCount: (val: number) => void
}

export function StepContentType({
  contentType,
  setContentType,
  questionCount,
  setQuestionCount,
  flashcardCount,
  setFlashcardCount,
}: StepContentTypeProps) {
  const [questionDraft, setQuestionDraft] = React.useState(String(questionCount))
  const [flashcardDraft, setFlashcardDraft] = React.useState(String(flashcardCount))

  React.useEffect(() => {
    setQuestionDraft(String(questionCount))
  }, [questionCount])

  React.useEffect(() => {
    setFlashcardDraft(String(flashcardCount))
  }, [flashcardCount])

  const commitCount = (
    draft: string,
    fallback: number,
    setter: (val: number) => void,
    setDraft: (val: string) => void
  ) => {
    const parsed = parseInt(draft, 10)
    const clamped = Number.isNaN(parsed)
      ? fallback
      : Math.min(50, Math.max(5, parsed))
    setter(clamped)
    setDraft(String(clamped))
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] leading-none rounded-sm">
          {"STEP 01 // CONTENT_TYPE_SELECTION"}
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight">
          Choose Generated Material Type & Volume
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Select the types of learning materials you would like the AI to generate and configure their quantities.
        </p>
      </div>

      {/* Content Type Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {CONTENT_TYPE_OPTIONS.map((type) => {
          const isSelected = contentType === type.id
          return (
            <button
              key={type.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setContentType(type.id)}
              className={cn(
                "flex flex-col text-left p-4 cursor-pointer min-h-[108px] min-w-0 justify-between rounded-sm",
                FOCUS_OUTLINE,
                isSelected
                  ? "ink-frame-sm bg-primary/15 text-foreground"
                  : "ink-btn bg-card text-foreground hover:bg-secondary"
              )}
            >
              <div className="space-y-1.5 min-w-0">
                <span className="text-xs font-mono font-bold uppercase tracking-[0.08em] text-foreground block">
                  {type.name}
                </span>
                <span
                  className={cn(
                    "text-xs leading-snug block font-sans",
                    isSelected ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {type.desc}
                </span>
              </div>
              <div
                className={cn(
                  "pt-2 mt-3 border-t-2 flex items-center",
                  isSelected ? "border-frame" : "border-border"
                )}
              >
                <span
                  className={cn(
                    "text-[10px] font-mono font-bold uppercase tracking-[0.12em]",
                    isSelected
                      ? "ink-stamp bg-primary text-primary-foreground px-2 py-0.5 leading-none rounded-sm"
                      : "text-foreground"
                  )}
                >
                  {isSelected ? "✓ SELECTED" : "SELECT"}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Quantity Selectors */}
      <div className="space-y-4 pt-4 border-t-2 border-border">
        {(contentType === "questions" || contentType === "both") && (
          <div className="ink-frame-sm bg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col min-w-0">
              <label
                htmlFor="question-count-input"
                className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase"
              >
                Questions Count
              </label>
              <span className="text-[10px] text-muted-foreground mt-0.5 font-mono uppercase tracking-[0.08em] tabular-nums">
                Range: 5 — 50 items
              </span>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 min-w-0">
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={questionCount}
                aria-label="Questions count slider"
                onChange={(e) => setQuestionCount(parseInt(e.target.value, 10) || 10)}
                className={cn("w-full sm:w-40 min-w-[120px] flex-1 accent-primary cursor-pointer", FOCUS_OUTLINE)}
              />
              <input
                id="question-count-input"
                type="number"
                min={5}
                max={50}
                value={questionDraft}
                onChange={(e) => {
                  const raw = e.target.value
                  setQuestionDraft(raw)
                  const parsed = parseInt(raw, 10)
                  if (!Number.isNaN(parsed) && parsed >= 5 && parsed <= 50) {
                    setQuestionCount(parsed)
                  }
                }}
                onBlur={() => commitCount(questionDraft, questionCount, setQuestionCount, setQuestionDraft)}
                className={cn(
                  "w-16 shrink-0 ink-input py-1.5 text-center text-sm font-mono tabular-nums rounded-sm",
                  FOCUS_OUTLINE
                )}
              />
            </div>
          </div>
        )}

        {(contentType === "flashcards" || contentType === "both") && (
          <div className="ink-frame-sm bg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col min-w-0">
              <label
                htmlFor="flashcard-count-input"
                className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase"
              >
                Flashcards Count
              </label>
              <span className="text-[10px] text-muted-foreground mt-0.5 font-mono uppercase tracking-[0.08em] tabular-nums">
                Range: 5 — 50 items
              </span>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 min-w-0">
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={flashcardCount}
                aria-label="Flashcards count slider"
                onChange={(e) => setFlashcardCount(parseInt(e.target.value, 10) || 10)}
                className={cn("w-full sm:w-40 min-w-[120px] flex-1 accent-primary cursor-pointer", FOCUS_OUTLINE)}
              />
              <input
                id="flashcard-count-input"
                type="number"
                min={5}
                max={50}
                value={flashcardDraft}
                onChange={(e) => {
                  const raw = e.target.value
                  setFlashcardDraft(raw)
                  const parsed = parseInt(raw, 10)
                  if (!Number.isNaN(parsed) && parsed >= 5 && parsed <= 50) {
                    setFlashcardCount(parsed)
                  }
                }}
                onBlur={() => commitCount(flashcardDraft, flashcardCount, setFlashcardCount, setFlashcardDraft)}
                className={cn(
                  "w-16 shrink-0 ink-input py-1.5 text-center text-sm font-mono tabular-nums rounded-sm",
                  FOCUS_OUTLINE
                )}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface StepStyleBiasProps {
  styleBias: StyleBiasOption
  setStyleBias: (val: StyleBiasOption) => void
}

export function StepStyleBias({ styleBias, setStyleBias }: StepStyleBiasProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-status-success text-status-success-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          {"STEP 02 // STYLE_PROFILE_BIAS"}
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight">
          Calibrate Pedagogical Output Bias
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Select the structural flavor of the questions. Technical profiles generate code elements, trace data, and visual state diagrams, while theoretical sets focus on core logic and terms.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STYLE_BIAS_OPTIONS.map((opt) => {
          const isSelected = styleBias === opt.id
          const isSuccessTone = opt.tone === "success"
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setStyleBias(opt.id)}
              className={cn(
                "p-5 sm:p-6 text-left flex flex-col justify-between gap-4 cursor-pointer rounded-sm min-h-[180px] min-w-0",
                FOCUS_OUTLINE,
                isSelected
                  ? isSuccessTone
                    ? "ink-frame-sm border-status-success bg-status-success/10 text-foreground"
                    : "ink-frame-sm bg-primary/15 text-foreground"
                  : "ink-btn bg-card text-foreground hover:bg-secondary"
              )}
            >
              <div className="space-y-2 min-w-0">
                <span
                  className={cn(
                    "text-[10px] font-mono tracking-[0.12em] uppercase font-bold block",
                    isSelected ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {opt.tag}
                </span>
                <h4 className="font-serif font-black text-lg tracking-tight text-foreground">
                  {opt.title}
                </h4>
                <p
                  className={cn(
                    "text-xs leading-relaxed font-sans",
                    isSelected ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {opt.desc}
                </p>
              </div>
              <div
                className={cn(
                  "pt-3 border-t-2 flex items-center",
                  isSelected
                    ? isSuccessTone
                      ? "border-status-success"
                      : "border-frame"
                    : "border-border"
                )}
              >
                <span
                  className={cn(
                    "text-[10px] font-mono font-bold uppercase tracking-[0.12em]",
                    isSelected
                      ? isSuccessTone
                        ? "ink-stamp bg-status-success text-status-success-foreground px-2 py-0.5 leading-none rounded-sm"
                        : "ink-stamp bg-primary text-primary-foreground px-2 py-0.5 leading-none rounded-sm"
                      : "text-foreground"
                  )}
                >
                  {isSelected ? "✓ SELECTED" : "SELECT"}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface StepCategoryFocusProps {
  categoryFocus: CategoryFocusOption
  setCategoryFocus: (val: CategoryFocusOption) => void
  existingCategories: string[]
  selectedCategory: string
  setSelectedCategory: (val: string) => void
  newCategoryName: string
  setNewCategoryName: (val: string) => void
}

export function StepCategoryFocus({
  categoryFocus,
  setCategoryFocus,
  existingCategories,
  selectedCategory,
  setSelectedCategory,
  newCategoryName,
  setNewCategoryName,
}: StepCategoryFocusProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="space-y-2">
        <span className="ink-stamp inline-block bg-primary text-primary-foreground px-2 py-0.5 text-[10px] leading-none rounded-sm">
          {"STEP 03 // CATEGORY_TARGETING"}
        </span>
        <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground tracking-tight">
          Choose Category Targeting Profile
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl font-sans">
          Choose where the new items belong. You can target all existing categories, target a specific existing one, or create a brand new category.
        </p>
      </div>

      {/* Category Focus Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CATEGORY_FOCUS_OPTIONS.map((focus) => {
          const isSelected = categoryFocus === focus.id
          return (
            <button
              key={focus.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setCategoryFocus(focus.id)}
              className={cn(
                "p-5 text-left flex flex-col justify-between gap-3 cursor-pointer rounded-sm min-h-[124px] min-w-0",
                FOCUS_OUTLINE,
                isSelected
                  ? "ink-frame-sm bg-primary/15 text-foreground"
                  : "ink-btn bg-card text-foreground hover:bg-secondary"
              )}
            >
              <div className="space-y-1.5 min-w-0">
                <span className="text-xs font-mono font-bold uppercase tracking-[0.08em] text-foreground block">
                  {focus.name}
                </span>
                <span
                  className={cn(
                    "text-xs leading-snug font-sans block",
                    isSelected ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {focus.desc}
                </span>
              </div>
              <div
                className={cn(
                  "pt-2 border-t-2 flex items-center",
                  isSelected ? "border-frame" : "border-border"
                )}
              >
                <span
                  className={cn(
                    "text-[10px] font-mono font-bold uppercase tracking-[0.12em]",
                    isSelected
                      ? "ink-stamp bg-primary text-primary-foreground px-2 py-0.5 leading-none rounded-sm"
                      : "text-foreground"
                  )}
                >
                  {isSelected ? "✓ SELECTED" : "SELECT"}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Conditional Inputs */}
      <div className="pt-4 border-t-2 border-border">
        {categoryFocus === "existing" && (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="existing-category-select"
              className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase"
            >
              Select Target Existing Category
            </label>
            {existingCategories.length > 0 ? (
              <select
                id="existing-category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={cn(
                  "w-full ink-input px-4 py-2.5 text-sm font-mono rounded-sm min-h-[44px] cursor-pointer",
                  FOCUS_OUTLINE
                )}
              >
                {existingCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {formatLabel(cat)} ({cat})
                  </option>
                ))}
              </select>
            ) : (
              <p role="status" className="text-xs font-mono text-muted-foreground uppercase">
                No existing categories found in this subject.
              </p>
            )}
          </div>
        )}

        {categoryFocus === "new" && (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="new-category-input"
              className="text-xs font-mono font-bold tracking-[0.12em] text-foreground uppercase flex flex-wrap items-center justify-between gap-2"
            >
              <span>Enter New Category Name</span>
              <span className="ink-stamp bg-primary text-primary-foreground px-1.5 py-0.5 text-[10px] leading-none rounded-sm">
                REQUIRED
              </span>
            </label>
            <input
              id="new-category-input"
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="E.g., Lexical Analysis, Socratic Dialogues, Heart Anatomy..."
              className={cn(
                "w-full ink-input px-4 py-2.5 text-sm font-mono placeholder:text-muted-foreground rounded-sm min-h-[44px]",
                FOCUS_OUTLINE
              )}
              autoComplete="off"
            />
            {newCategoryName.trim() && (
              <p className="text-[11px] font-mono text-muted-foreground uppercase mt-1 break-all">
                Slug mapping: {toCategorySlug(newCategoryName)}
              </p>
            )}
          </div>
        )}

        {categoryFocus === "all" && (
          <div className="ink-frame-sm bg-surface-deep p-4 text-xs font-mono text-foreground">
            <p className="font-bold text-foreground uppercase tracking-[0.1em] mb-1">
              Target Categories Context:
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {existingCategories.map((cat) => (
                <span
                  key={cat}
                  className="px-2 py-0.5 bg-card text-foreground text-[10px] font-mono font-bold border-2 border-border rounded-sm break-words"
                >
                  {formatLabel(cat)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
