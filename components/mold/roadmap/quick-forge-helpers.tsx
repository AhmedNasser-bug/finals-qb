"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { parseSubjectJson, validateSubjectData } from "@/lib/subject-persistence"
import { humanizeImporterMessage } from "@/lib/subject/importer-messages"
import type { FullSubjectData, StudyGoalPreset } from "@/lib/mold-types"

export const FORGE_STEPS = [
  { num: 1 as const, label: "Name", heading: "Name your deck & goal" },
  { num: 2 as const, label: "Copy & AI", heading: "Copy prompt & open an AI bot" },
  { num: 3 as const, label: "Paste", heading: "Paste your AI output" },
]

export function QuickForgeStepper({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol aria-label="Quick subject steps" className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
      {FORGE_STEPS.map((item, idx) => {
        const active = step === item.num
        const done = step > item.num
        return (
          <React.Fragment key={item.num}>
            <li aria-current={active ? "step" : undefined} className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "w-5 h-5 rounded-sm border-2 inline-flex items-center justify-center font-bold tabular-nums text-[10px]",
                  active
                    ? "border-frame bg-primary text-primary-foreground"
                    : done
                    ? "border-status-success bg-status-success text-status-success-foreground"
                    : "border-border bg-surface-deep text-muted-foreground"
                )}
              >
                {done ? (
                  <>
                    <span aria-hidden="true">✓</span>
                    <span className="sr-only">Completed step {item.num}: </span>
                  </>
                ) : (
                  item.num
                )}
              </span>
              <span className={active ? "font-bold text-foreground" : "text-muted-foreground"}>
                {item.label}
              </span>
            </li>
            {idx < FORGE_STEPS.length - 1 && (
              <li aria-hidden="true" className="text-muted-foreground font-bold">
                →
              </li>
            )}
          </React.Fragment>
        )
      })}
    </ol>
  )
}

export async function copyPromptText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement("textarea")
    ta.value = text
    ta.setAttribute("readonly", "")
    ta.style.position = "fixed"
    ta.style.opacity = "0"
    document.body.appendChild(ta)
    ta.select()
    document.execCommand("copy")
    document.body.removeChild(ta)
  }
}

export function buildForgedSubject(
  rawInput: string,
  courseName: string,
  studyGoal: StudyGoalPreset,
  existingIds: string[]
): { subject?: FullSubjectData; error?: string } {
  const parsed = parseSubjectJson(rawInput)
  if (parsed.parseError !== undefined) {
    return {
      error: parsed.parseError
        ? humanizeImporterMessage(parsed.parseError)
        : "Could not read the pasted reply. Copy the AI's complete response and try again.",
    }
  }

  const validated = validateSubjectData(parsed.data)
  if (!validated.valid || !validated.subject) {
    return {
      error: validated.errors[0]
        ? humanizeImporterMessage(validated.errors[0])
        : "Could not validate this study deck. Copy the AI's complete reply and try again.",
    }
  }

  const candidate = validated.subject
  const trimmedName = courseName.trim()
  return {
    subject: {
      ...candidate,
      id: existingIds.includes(candidate.id)
        ? `${candidate.id}-${Date.now().toString(36).slice(-4)}`
        : candidate.id,
      name: trimmedName || candidate.name,
      config: {
        ...candidate.config,
        title: trimmedName || candidate.config.title,
        studyGoal,
      },
    },
  }
}
