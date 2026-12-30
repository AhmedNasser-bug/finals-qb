import { autoFixSingleQuestion } from "./auto-fix-question"
import { VALID_DIFFICULTIES, VALID_STUDY_GOALS, VALID_TYPES } from "./types"

function autoFixQuestions(obj: Record<string, unknown>, warnings: string[]) {
  if (!Array.isArray(obj.questions)) return;

  const seenIds = new Set<string>()

  const newQuestions = []
  let fixedQuestionsCount = 0

  for (let i = 0; i < obj.questions.length; i++) {
    const q = obj.questions[i]
    if (typeof q !== "object" || q === null) {
      continue
    }

    const qObj = { ...(q as Record<string, unknown>) }

    if (qObj.subcategory !== undefined) {
      if (typeof qObj.subcategory === "string" && qObj.subcategory.trim() !== "") {
        qObj.subcategory = qObj.subcategory.trim()
      } else {
        delete qObj.subcategory
      }
    }

    if (autoFixSingleQuestion(qObj, i, seenIds, VALID_TYPES, VALID_DIFFICULTIES, warnings)) {
        fixedQuestionsCount++;
    }

    newQuestions.push(qObj)
  }

  obj.questions = newQuestions
}

function autoFixTerminology(obj: Record<string, unknown>, warnings: string[]) {
  if (
    typeof obj.terminology !== "object" ||
    obj.terminology === null ||
    Array.isArray(obj.terminology)
  ) {
    obj.terminology = {}
  }

  const termDict = obj.terminology as Record<string, unknown>

  // Auto-generate empty terminology keys for any categories used by questions
  if (Array.isArray(obj.questions)) {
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

export function autoFixSubjectData(obj: Record<string, unknown>, warnings: string[]) {
  // Only treat as a subject and auto-fix if it has at least one subject signature key
  const hasSignature = 
    Array.isArray(obj.questions) || 
    Array.isArray(obj.flashcards) || 
    (typeof obj.terminology === "object" && obj.terminology !== null && !Array.isArray(obj.terminology)) ||
    typeof obj.name === "string" ||
    (typeof obj.config === "object" && obj.config !== null && !Array.isArray(obj.config))

  if (!hasSignature) return;

  // 1. Recover Name and ID
  if (typeof obj.name !== "string" || obj.name.trim() === "") {
    obj.name = "Imported Subject"
    warnings.push(`"name" was missing or invalid; defaulted to "Imported Subject".`)
  }
  
  if (typeof obj.id !== "string" || obj.id.trim() === "") {
    const slug = (obj.name as string).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    obj.id = slug || "imported-subject"
    warnings.push(`"id" was missing or invalid; automatically generated "${obj.id}" based on subject name.`)
  }

  // 2. Recover Config Block
  if (typeof obj.config !== "object" || obj.config === null || Array.isArray(obj.config)) {
    obj.config = {
      title: obj.name,
      description: `Pedagogical study subject generated for ${obj.name}.`
    }
    warnings.push(`"config" block was missing or invalid; generated default config block.`)
  } else {
    const config = obj.config as Record<string, unknown>
    if (typeof config.title !== "string" || config.title.trim() === "") {
      config.title = obj.name
      warnings.push(`"config.title" was missing; defaulted to subject name.`)
    }
    if (typeof config.description !== "string" || config.description.trim() === "") {
      config.description = `Study subject generated for ${obj.name}.`
      warnings.push(`"config.description" was missing; generated placeholder description.`)
    }
    if (config.studyGoal !== undefined && !VALID_STUDY_GOALS.has(config.studyGoal as string)) {
      warnings.push(`"config.studyGoal" value "${String(config.studyGoal)}" was unrecognized; cleared to default.`)
      delete config.studyGoal
    }
  }

  // 3. Recover Questions Array
  if (!Array.isArray(obj.questions)) {
    obj.questions = []
    warnings.push(`"questions" array was missing or invalid; initialized as empty array.`)
  }
  
  if ((obj.questions as unknown[]).length === 0) {
    obj.questions = [
      {
        id: "q-default-1",
        type: "MCQ",
        difficulty: "Medium",
        category: "general",
        question: `Welcome to ${obj.name}! This is a placeholder question generated during recovery.`,
        options: [
          { label: "A", text: "Ready to start" },
          { label: "B", text: "Ready to learn" }
        ],
        answer: "A",
        explanation: "Placeholder question generated during import validation recovery.",
        hint: "Select option A to proceed."
      }
    ]
    warnings.push(`"questions" array was empty; seeded a default placeholder question to ensure subject remains playable.`)
  }

  // 4. Recover Flashcards Array
  if (!Array.isArray(obj.flashcards)) {
    obj.flashcards = []
    warnings.push(`"flashcards" array was missing or invalid; initialized as empty array.`)
  }

  // 5. Recover Terminology Object
  if (typeof obj.terminology !== "object" || obj.terminology === null || Array.isArray(obj.terminology)) {
    obj.terminology = {}
    warnings.push(`"terminology" dictionary was missing or invalid; initialized as empty object.`)
  }

  // 6. Recover Achievements Array
  if (!Array.isArray(obj.achievements)) {
    obj.achievements = []
    warnings.push(`"achievements" array was missing or invalid; initialized as empty array.`)
  }

  // 7. Invoke deeply nested corrections
  autoFixQuestions(obj, warnings)
  autoFixTerminology(obj, warnings)
}
