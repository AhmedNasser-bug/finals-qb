import { VALID_DIFFICULTIES, VALID_STUDY_GOALS, VALID_TYPES } from "./types"

export function validateConfigBlock(obj: Record<string, unknown>, errors: string[]) {
  if (typeof obj.config !== "object" || obj.config === null || Array.isArray(obj.config)) {
    errors.push('Missing required object field: "config".')
    return;
  }

  const config = obj.config as Record<string, unknown>
  if (typeof config.title !== "string" || config.title.trim() === "") {
    errors.push('"config.title" must be a non-empty string.')
  }
  if (typeof config.description !== "string" || config.description.trim() === "") {
    errors.push('"config.description" must be a non-empty string.')
  }
  if (config.studyGoal !== undefined && !VALID_STUDY_GOALS.has(config.studyGoal as string)) {
    errors.push('"config.studyGoal" must be one of "finals_prep", "concept_journey", "quick_drill", or "full_revision".')
  }
}

function validateSingleQuestion(
  qObj: Record<string, unknown>,
  i: number,
  seenIds: Set<string>,
  errors: string[]
) {
  const prefix = `questions[${i}]`;

  if (typeof qObj.id !== "string" || qObj.id.trim() === "") {
    errors.push(`${prefix}: missing "id".`);
  } else if (seenIds.has(qObj.id)) {
    errors.push(`${prefix}: duplicate id "${qObj.id}".`);
  } else {
    seenIds.add(qObj.id);
  }

  if (!VALID_TYPES.has(qObj.type as string)) {
    errors.push(`${prefix}: "type" must be "MCQ" or "TrueFalse", got "${qObj.type}".`);
  }
  if (!VALID_DIFFICULTIES.has(qObj.difficulty as string)) {
    errors.push(`${prefix}: "difficulty" must be "Easy", "Medium", or "Hard", got "${qObj.difficulty}".`);
  }
  if (typeof qObj.category !== "string" || qObj.category.trim() === "") {
    errors.push(`${prefix}: missing "category".`);
  }
  if (typeof qObj.question !== "string" || qObj.question.trim() === "") {
    errors.push(`${prefix}: missing "question" text.`);
  }
  if (!Array.isArray(qObj.options) || qObj.options.length < 2) {
    errors.push(`${prefix}: "options" must be an array with at least 2 entries.`);
  }
  if (typeof qObj.answer !== "string" || qObj.answer.trim() === "") {
    errors.push(`${prefix}: missing "answer".`);
  }

  // diagramPosition must be a known value if present
  if (qObj.diagramPosition != null && qObj.diagramPosition !== "right" && qObj.diagramPosition !== "below") {
    errors.push(`${prefix}: "diagramPosition" must be "right" or "below", got "${qObj.diagramPosition}".`);
  }

  // answer label must exist in options
  if (!Array.isArray(qObj.options) || qObj.options.length === 0 || typeof qObj.answer !== "string") {
    return;
  }

  let labelExists = false;
  for (let j = 0; j < qObj.options.length; j++) {
    const opt = qObj.options[j] as Record<string, unknown>;
    if (opt.label === qObj.answer) {
      labelExists = true;
      break;
    }
  }

  if (!labelExists) {
    const options = qObj.options as Record<string, unknown>[];
    const labels = new Array(options.length);
    for (let j = 0; j < options.length; j++) {
      labels[j] = options[j].label;
    }
    errors.push(`${prefix}: answer "${qObj.answer}" does not match any option label (${labels.join(", ")}).`);
  }
  if (qObj.type === "TrueFalse" && qObj.answer !== "A" && qObj.answer !== "B") {
    errors.push(`${prefix}: TrueFalse answer must be "A" (True) or "B" (False), got "${qObj.answer}".`);
  }
}

export function validateQuestionsArray(obj: Record<string, unknown>, errors: string[]) {
  if (!Array.isArray(obj.questions)) {
    errors.push('"questions" must be an array.')
    return;
  }

  if (obj.questions.length === 0) {
    errors.push('"questions" array is empty — at least one question is required.')
    return;
  }

  const seenIds = new Set<string>()

  for (let i = 0; i < obj.questions.length; i++) {
    const q = obj.questions[i];
    if (typeof q !== "object" || q === null) {
      errors.push(`questions[${i}]: must be an object.`)
      continue
    }
    const qObj = q as Record<string, unknown>

    validateSingleQuestion(qObj, i, seenIds, errors)

    // Bail after 8 errors to avoid flooding the UI
    if (errors.length >= 8) break
  }
}

export function validateFlashcardsArray(obj: Record<string, unknown>, errors: string[], warnings: string[]) {
  if (!Array.isArray(obj.flashcards)) {
    warnings.push('"flashcards" field is missing or not an array — flashcard mode will be empty.')
    return;
  }

  if (obj.flashcards.length === 0) {
    warnings.push('"flashcards" array is empty — flashcard mode will have no cards.')
    return;
  }

  for (let i = 0; i < obj.flashcards.length; i++) {
    const fc = obj.flashcards[i];
    if (typeof fc !== "object" || fc === null) {
      errors.push(`flashcards[${i}]: must be an object.`)
      continue
    }
    const fcObj = fc as Record<string, unknown>
    if (typeof fcObj.id !== "string" || fcObj.id.trim() === "") {
      errors.push(`flashcards[${i}]: missing "id".`)
    }
    if (typeof fcObj.term !== "string" || fcObj.term.trim() === "") {
      errors.push(`flashcards[${i}]: missing "term" (or legacy "front").`)
    }
    if (typeof fcObj.definition !== "string" || fcObj.definition.trim() === "") {
      errors.push(`flashcards[${i}]: missing "definition" (or legacy "back").`)
    }
  }
}

export function validateTerminologyDict(obj: Record<string, unknown>, warnings: string[]) {
  if (
    typeof obj.terminology !== "object" ||
    obj.terminology === null ||
    Array.isArray(obj.terminology)
  ) {
    warnings.push('"terminology" field is missing or invalid — Full Revision glossary will be empty.')
    return;
  }

  if (Object.keys(obj.terminology as object).length === 0) {
    warnings.push('"terminology" object is empty — Full Revision glossary will be empty.')
    return;
  }

  for (const [catKey, entries] of Object.entries(obj.terminology as Record<string, unknown>)) {
    if (!Array.isArray(entries)) {
      warnings.push(`terminology["${catKey}"]: expected an array of {term, definition} objects — category skipped.`)
      continue
    }
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (typeof entry !== "object" || entry === null) {
        warnings.push(`terminology["${catKey}"][${i}]: not an object — entry skipped.`)
        continue
      }
      const e = entry as Record<string, unknown>
      if (typeof e.term !== "string" || e.term.trim() === "") {
        warnings.push(`terminology["${catKey}"][${i}]: missing "term" — entry skipped.`)
        continue
      }
      if (typeof e.definition !== "string" || e.definition.trim() === "") {
        warnings.push(`terminology["${catKey}"][${i}]: missing "definition" — entry skipped.`)
      }
    }
  }
}

export function validateAchievementsArray(obj: Record<string, unknown>, warnings: string[]) {
  if (!Array.isArray(obj.achievements)) {
    warnings.push('"achievements" field is missing — no achievements will be tracked for this subject.')
  }
}
