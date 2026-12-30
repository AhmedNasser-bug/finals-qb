import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  AI_BOT_LAUNCHERS,
  extractParseErrorPosition,
  humanizeImporterMessage,
} from "./importer-messages.ts"

describe("AI_BOT_LAUNCHERS", () => {
  test("contains 4 bots with https links, Gemini recommended with Tasks vs Chat, and no JSON copy", () => {
    assert.strictEqual(AI_BOT_LAUNCHERS.length, 4)

    for (const bot of AI_BOT_LAUNCHERS) {
      assert.ok(bot.href.startsWith("https://"), `${bot.id} must use https://`)
      assert.doesNotMatch(bot.name, /json/i)
      assert.doesNotMatch(bot.recommendedMode, /json/i)
      assert.doesNotMatch(bot.avoidMode, /json/i)
      assert.doesNotMatch(bot.tip, /json/i)
      if (bot.badge) assert.doesNotMatch(bot.badge, /json/i)
    }

    const gemini = AI_BOT_LAUNCHERS.find((b) => b.id === "gemini")
    assert.ok(gemini, "Gemini must be included")
    assert.strictEqual(gemini.badge, "Recommended")
    assert.match(gemini.recommendedMode, /Tasks/i)
    assert.match(gemini.avoidMode, /Chat/i)
  })
})

describe("extractParseErrorPosition", () => {
  test("extracts numeric position from parse errors and ignores other messages", () => {
    assert.strictEqual(
      extractParseErrorPosition("JSON parse error: Unexpected token } at position 142"),
      142
    )
    assert.strictEqual(extractParseErrorPosition("JSON parse error: Unexpected end"), null)
    assert.strictEqual(extractParseErrorPosition("Missing required field at position 12"), null)
  })
})

describe("humanizeImporterMessage", () => {
  test("removes all JSON and .json terminology from real persistence errors and warnings", () => {
    const samples = [
      "JSON parse error: Unexpected end of JSON input",
      "Invalid JSON.",
      "Root value must be a JSON object, not an array or primitive.",
      "Removed surrounding markdown code block fences (```json ... ```).",
      "Balanced and auto-closed truncated brackets or braces at the end of the JSON.",
      "Only .json files are accepted.",
      "Invalid JSON payload. Paste the JSON deck from your AI app.",
      "Expected a valid JSON schema for this dataset.",
    ]

    for (const sample of samples) {
      const cleaned = humanizeImporterMessage(sample)
      assert.doesNotMatch(cleaned, /json/i, `Expected no JSON in: "${cleaned}"`)
      assert.ok(cleaned.trim().length > 0, "Cleaned message must stay non-empty")
    }

    assert.strictEqual(
      humanizeImporterMessage('JSON parse error: Unexpected token \'h\', "hello world" is not valid JSON'),
      'Could not read the AI reply: Unexpected token \'h\', "hello world" is not a complete study deck'
    )
    assert.strictEqual(
      humanizeImporterMessage("JSON parse error: Unexpected end of JSON input"),
      "Could not read the AI reply: the reply ended early before finishing"
    )
    assert.strictEqual(
      humanizeImporterMessage("JSON parse error: Unexpected token } at position 142"),
      "Could not read the AI reply: Unexpected token } at position 142"
    )
    assert.strictEqual(
      humanizeImporterMessage("Root value must be a JSON object, not an array or primitive."),
      "The pasted output must be a complete study deck, not an array or primitive."
    )
  })
})
