"use client"

import * as React from "react"
import DOMPurify from "isomorphic-dompurify"
import { cn } from "@/lib/utils"
import { useQuestionCard } from "@/lib/question-card-context"
import { renderMath } from "@/lib/utils/math-renderer"
import { MermaidDiagram } from "@/components/mold/common/mermaid-diagram"
import { useQuestionVisuals } from "@/components/mold/game/use-question-visuals"

function VisualSection({
  label,
  mode,
  isSingle,
  children,
}: {
  label: string
  mode: "side" | "below"
  isSingle: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 w-full min-w-0",
        mode === "below"
          ? isSingle
            ? "shrink-0 min-h-[280px] h-[280px]"
            : "shrink-0 min-h-[220px] h-[220px]"
          : isSingle
            ? "flex-1 min-h-0 h-full"
            : "shrink-0 min-h-[300px] h-[300px]"
      )}
    >
      <span className="font-mono text-[9px] font-bold tracking-[0.14em] text-muted-foreground uppercase select-none shrink-0">
        {label}
      </span>
      {children}
    </div>
  )
}

export function QuestionCardMermaidDiagram({ mode = "side" }: { mode?: "side" | "below" }) {
  const { state } = useQuestionCard()
  const { currentQuestion } = state
  const { chart, hasVisualLatex, hasVisualHtml, hasVisualActive } = useQuestionVisuals(currentQuestion)

  if (!hasVisualActive) return null

  const diagId = `q-diag-${currentQuestion.id}-${mode}`
  const activeVisualsCount = [!!chart, hasVisualLatex, hasVisualHtml].filter(Boolean).length
  const isSingle = activeVisualsCount === 1

  const inner = (
    <div className="flex flex-col gap-2 h-full min-h-0 w-full min-w-0">
      <span className="font-mono text-[10px] font-bold tracking-[0.16em] uppercase text-muted-foreground select-none shrink-0">
        VISUAL_SPECIMEN_PANEL
      </span>
      <div
        className={cn(
          "flex-1 flex flex-col gap-4 pr-1 min-h-0 w-full min-w-0",
          mode === "below" ? "max-h-[320px] overflow-y-auto" : "h-full overflow-y-auto"
        )}
      >
        {chart && (
          <VisualSection label="[VISUAL_1: MERMAID_DIAGRAM]" mode={mode} isSingle={isSingle}>
            <div className="bg-surface-deep border-2 border-frame p-3 flex-1 overflow-auto rounded-sm relative w-full h-full">
              <MermaidDiagram chart={chart} id={diagId} className="w-full h-full" />
            </div>
          </VisualSection>
        )}

        {hasVisualLatex && (
          <VisualSection label="[VISUAL_2: LATEX_FORMULA]" mode={mode} isSingle={isSingle}>
            <div
              className="bg-surface-deep border-2 border-frame p-4 text-center rounded-sm overflow-auto text-foreground w-full h-full flex items-center justify-center"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(renderMath(`$$${currentQuestion.visualLatex}$$`)),
              }}
            />
          </VisualSection>
        )}

        {hasVisualHtml && (
          <VisualSection label="[VISUAL_3: SPECIMEN_HTML]" mode={mode} isSingle={isSingle}>
            <div
              dir="auto"
              className="bg-surface-deep border-2 border-frame p-4 rounded-sm text-start text-sm text-foreground overflow-auto font-sans w-full h-full break-words"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(renderMath(currentQuestion.visualHtml ?? "")),
              }}
            />
          </VisualSection>
        )}
      </div>
    </div>
  )

  if (mode === "side") {
    return <div className="hidden md:flex flex-col min-h-0 h-full w-full">{inner}</div>
  }

  return <div className="md:hidden w-full shrink-0 mb-4">{inner}</div>
}
