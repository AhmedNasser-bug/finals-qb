// ─── Validation Normalisation Helpers (legacy → current schema) ───────────────

export function normalizeFlashcards(obj: Record<string, unknown>, warnings: string[]) {
  if (!Array.isArray(obj.flashcards)) return;

  let legacyKeys = false
  const newFlashcards = new Array(obj.flashcards.length)
  for (let i = 0; i < obj.flashcards.length; i++) {
    const fc = obj.flashcards[i]
    if (typeof fc !== "object" || fc === null) {
      newFlashcards[i] = fc
      continue
    }
    const card = { ...(fc as Record<string, unknown>) }
    if ("front" in card && !("term" in card)) {
      card.term = card.front
      delete card.front
      legacyKeys = true
    }
    if ("back" in card && !("definition" in card)) {
      card.definition = card.back
      delete card.back
      legacyKeys = true
    }
    if (typeof card.category !== "string" || card.category.trim() === "") {
      card.category = "_general"
    }
    newFlashcards[i] = card
  }
  obj.flashcards = newFlashcards
  if (legacyKeys) {
    warnings.push('"flashcards": legacy "front"/"back" keys remapped to "term"/"definition".')
  }
}

export function normalizeTerminology(obj: Record<string, unknown>, warnings: string[]) {
  if (obj.terminology === undefined) return;

  if (
    typeof obj.terminology !== "object" ||
    obj.terminology === null ||
    Array.isArray(obj.terminology)
  ) {
    obj.terminology = {}
  }

  const termObj = obj.terminology as Record<string, unknown>
  if (Object.keys(termObj).length > 0) {
    const firstVal = Object.values(termObj)[0]
    if (typeof firstVal === "string") {
      // Entire map is flat strings — lift into a single _general bucket
      const entries = Object.entries(termObj)
      const lifted = new Array(entries.length)
      for (let i = 0; i < entries.length; i++) {
        lifted[i] = {
          term: entries[i][0],
          definition: entries[i][1] as string,
        }
      }
      obj.terminology = { _general: lifted }
      warnings.push('"terminology": legacy flat {term: string} format normalised to nested category arrays.')
    }
  }

  // Auto-generate empty terminology keys for any categories used by questions
  if (Array.isArray(obj.questions)) {
    const termDict = obj.terminology as Record<string, unknown>
    obj.questions.forEach((q: any) => {
      if (q && typeof q.category === "string" && q.category.trim() !== "") {
        const cat = q.category.trim()
        if (!Array.isArray(termDict[cat])) {
          termDict[cat] = []
        }
      }
    })
  }
}

export function normalizeAchievements(obj: Record<string, unknown>, warnings: string[]) {
  const VALID_CONDITION_TYPES = new Set([
    "accuracy_gte", "streak_gte", "mode_complete", "speedrun_under",
    "no_hints", "all_categories", "runs_gte", "all_unlocked",
  ])
  if (!Array.isArray(obj.achievements)) return;

  let missingIcons = 0
  let missingConditions = 0
  let unknownCondTypes = 0
  const newAchievements = new Array(obj.achievements.length)
  for (let i = 0; i < obj.achievements.length; i++) {
    const ach = obj.achievements[i]
    if (typeof ach !== "object" || ach === null) {
      newAchievements[i] = ach
      continue
    }
    const a = { ...(ach as Record<string, unknown>) }
    // Default icon
    if (typeof a.icon !== "string" || a.icon.trim() === "") {
      a.icon = "Award"
      missingIcons++
    }
    // Default / fix condition
    if (typeof a.condition !== "object" || a.condition === null) {
      a.condition = { type: "runs_gte", value: 1 }
      missingConditions++
      newAchievements[i] = a
      continue
    }

    const cond = { ...(a.condition as Record<string, unknown>) }
    if (typeof cond.type !== "string" || !VALID_CONDITION_TYPES.has(cond.type)) {
      cond.type = "runs_gte"
      cond.value = 1
      unknownCondTypes++
    }
    a.condition = cond
    newAchievements[i] = a
  }
  obj.achievements = newAchievements
  if (missingIcons > 0) {
    warnings.push(`achievements: ${missingIcons} entr${missingIcons === 1 ? "y" : "ies"} missing "icon" — defaulted to "Award".`)
  }
  if (missingConditions > 0) {
    warnings.push(`achievements: ${missingConditions} entr${missingConditions === 1 ? "y" : "ies"} missing "condition" — defaulted to runs_gte:1.`)
  }
  if (unknownCondTypes > 0) {
    warnings.push(`achievements: ${unknownCondTypes} entr${unknownCondTypes === 1 ? "y" : "ies"} had unknown condition type — defaulted to runs_gte:1.`)
  }
}
