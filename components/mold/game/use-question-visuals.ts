"use client"

import * as React from "react"
import type { Question } from "@/lib/mold-types"
import { parseRichTextParts } from "@/components/mold/common/rich-text"

export interface QuestionVisuals {
  hasDedicatedDiagram: boolean
  parts: ReturnType<typeof parseRichTextParts>
  hasInlineDiagram: boolean
  hasDiagram: boolean
  diagramBelow: boolean
  chart: string | undefined
  hasVisualLatex: boolean
  hasVisualHtml: boolean
  hasVisualActive: boolean
}

export function useQuestionVisuals(question: Question): QuestionVisuals {
  return React.useMemo(() => {
    const hasDedicatedDiagram = !!question.diagram
    const parts = parseRichTextParts(question.question)
    const hasInlineDiagram = !hasDedicatedDiagram && parts.some((p) => p.type === "mermaid")
    const hasDiagram = hasDedicatedDiagram || hasInlineDiagram
    const diagramBelow = hasDedicatedDiagram && question.diagramPosition === "below"

    let chart = question.diagram
    if (!chart && hasInlineDiagram) {
      chart = parts.find((p) => p.type === "mermaid")?.content
    }

    const hasVisualLatex = !!question.visualLatex
    const hasVisualHtml = !!question.visualHtml
    const hasVisualActive = hasDiagram || hasVisualLatex || hasVisualHtml

    return {
      hasDedicatedDiagram,
      parts,
      hasInlineDiagram,
      hasDiagram,
      diagramBelow,
      chart,
      hasVisualLatex,
      hasVisualHtml,
      hasVisualActive,
    }
  }, [
    question.diagram,
    question.diagramPosition,
    question.question,
    question.visualLatex,
    question.visualHtml,
  ])
}
