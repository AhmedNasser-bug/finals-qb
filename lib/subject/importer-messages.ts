export type AiBotId = "gemini" | "chatgpt" | "claude" | "deepseek"

export interface AiBotLauncherOption {
  readonly id: AiBotId
  readonly name: string
  readonly href: string
  readonly recommendedMode: string
  readonly avoidMode: string
  readonly tip: string
  readonly badge?: string
}

export const AI_BOT_LAUNCHERS: readonly AiBotLauncherOption[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    href: "https://gemini.google.com/app",
    badge: "Recommended",
    recommendedMode: "Tasks mode",
    avoidMode: "plain Chat",
    tip: "Flip the toggle from Chat to Tasks (or Thinking) so full decks never cut off.",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    href: "https://chatgpt.com",
    recommendedMode: "Thinking / Agent",
    avoidMode: "Instant chat",
    tip: "Use Thinking or Agent mode instead of quick Instant chat for complete outputs.",
  },
  {
    id: "claude",
    name: "Claude",
    href: "https://claude.ai/new",
    recommendedMode: "Extended Thinking",
    avoidMode: "quick chat",
    tip: "Turn on Extended Thinking for tighter explanations and clean formatting.",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    href: "https://chat.deepseek.com",
    recommendedMode: "DeepThink",
    avoidMode: "standard chat",
    tip: "Enable DeepThink for multi-step syllabus coverage and fewer missing fields.",
  },
] as const

export function extractParseErrorPosition(rawError: string): number | null {
  if (!/parse error/i.test(rawError)) return null
  const match = rawError.match(/at position (\d+)/i)
  if (!match) return null
  const pos = Number.parseInt(match[1], 10)
  return Number.isNaN(pos) ? null : pos
}

export function humanizeImporterMessage(message: string): string {
  return message
    .replace(/JSON parse error:\s*/gi, "Could not read the AI reply: ")
    .replace(/Unexpected end of JSON input/gi, "the reply ended early before finishing")
    .replace(/\bis not valid JSON\b/gi, "is not a complete study deck")
    .replace(/Invalid JSON\.?/gi, "The pasted text is not a complete study deck.")
    .replace(/Root value must be a JSON object/gi, "The pasted output must be a complete study deck")
    .replace(/\(\s*```json\s*\.\.\.\s*```\s*\)/gi, "(code block wrapper)")
    .replace(/```json/gi, "code block")
    .replace(/at the end of the JSON\b/gi, "at the end of the AI reply")
    .replace(/\bJSON\s+(?:object|payload|structure|schema|dataset|file|data)\b/gi, "study deck")
    .replace(/\.json\b/gi, "deck file")
    .replace(/\bJSON\b/gi, "study deck")
}
