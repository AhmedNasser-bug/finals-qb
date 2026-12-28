export interface SceneMeta {
  id: string
  idx: number
  tempo: number
  label: string
  railTitle: string
  inverted?: boolean
}

export const LANDING_SCENES: SceneMeta[] = [
  { id: "s-01", idx: 0, tempo: 165, label: "01 / 09 · CALM", railTitle: "01 · Calm" },
  { id: "s-02", idx: 1, tempo: 145, label: "02 / 09 · PRACTICE", railTitle: "02 · Practice", inverted: true },
  { id: "s-03", idx: 2, tempo: 135, label: "03 / 09 · KEEP YOURS", railTitle: "03 · Keep Yours" },
  { id: "s-04", idx: 3, tempo: 125, label: "04 / 09 · SHARE CLASS", railTitle: "04 · Share Class", inverted: true },
  { id: "s-05", idx: 4, tempo: 115, label: "05 / 09 · FOCUS & PRINT", railTitle: "05 · Focus & Print" },
  { id: "s-06", idx: 5, tempo: 105, label: "06 / 09 · ANY AI $0", railTitle: "06 · Any AI $0" },
  { id: "s-07", idx: 6, tempo: 95, label: "07 / 09 · STUDY MAP", railTitle: "07 · Study Map", inverted: true },
  { id: "s-08", idx: 7, tempo: 120, label: "08 / 09 · PLANS", railTitle: "08 · Plans" },
  { id: "s-09", idx: 8, tempo: 150, label: "09 / 09 · FINALS READY", railTitle: "09 · Finals Ready", inverted: true },
]

export const QUICKSTART_AI_PROMPT = `Generate a valid Finalist FullSubjectData JSON object for "[YOUR COURSE]".
Keys: id (kebab-case), name, config { title, description, version: "1.0" }, questions[], flashcards[], terminology{}, achievements[].
Each question: id, type ("MCQ" | "TrueFalse"), difficulty ("Easy" | "Medium" | "Hard"), category, question, options (4 equal-length A-D), answer, hint, explanation. Use $$...$$ for KaTeX and optional Mermaid in "diagram".`

export const STUDY_MODES_LIST = [
  { name: "Speedrun", tag: "5:00 CLOCK", desc: "Fixed countdown pressure against the full bank." },
  { name: "Blitz", tag: "2:00 SPRINT", desc: "Rapid-fire 20-item daily cognitive warm-up." },
  { name: "Hardcore", tag: "HARD ONLY", desc: "Strips easy stems so only edge cases remain." },
  { name: "Survival", tag: "15s -> 5s", desc: "3 lives with progressive per-question compression." },
  { name: "Practice", tag: "UNTIMED", desc: "Isolate weak syllabus categories with Socratic hints." },
  { name: "Flashcards", tag: "SM-2 + CHI", desc: "Spaced retrieval tuned to >7,000 ms hesitation." },
  { name: "Full Revision", tag: "1..N ORDER", desc: "Deterministic exam-order coverage audit." },
]

export const PRELOADED_COURSES = [
  { id: "system-programming", name: "System Programming", questions: 200, flashcards: 42 },
  { id: "advanced-programming", name: "Advanced Programming", questions: 200, flashcards: 46 },
  { id: "robotics-engineering", name: "Robotics Engineering", questions: 160, flashcards: 65 },
  { id: "hci-cs310-final", name: "HCI CS310 — Final Mastery", questions: 80, flashcards: 40 },
  { id: "professional-communication", name: "Professional Communication for CS & AI", questions: 75, flashcards: 45 },
  { id: "human-computer-interaction", name: "Human Computer Interaction", questions: 60, flashcards: 30 },
  { id: "feasibility-study", name: "Economic Feasibility (Arabic RTL)", questions: 20, flashcards: 30, rtl: true },
  { id: "ai-vibe-coding", name: "AI & Vibe Coding Literacy", questions: 20, flashcards: 15 },
  { id: "data-structures", name: "Data Structures", questions: 18, flashcards: 5 },
  { id: "intro-to-cs", name: "Intro to Computer Science", questions: 13, flashcards: 5 },
  { id: "theory-of-computation", name: "Theory of Computation", questions: 2, flashcards: 1 },
]

export interface PricingMatrixRow {
  feature: string
  core: string
  monthly: string
  yearly: string
  lifetime: string
}

export const PRICING_ROWS: PricingMatrixRow[] = [
  {
    feature: "Price",
    core: "$0 forever",
    monthly: "$9.99 / mo",
    yearly: "$5.99 / mo",
    lifetime: "$149 once",
  },
  {
    feature: "Best for",
    core: "BYO JSON & preloaded banks",
    monthly: "Finals-week cramming",
    yearly: "Full-year degree prep",
    lifetime: "Multi-year & board exams",
  },
  {
    feature: "All 7 study modes & 848 sample Qs",
    core: "Included",
    monthly: "Included",
    yearly: "Included",
    lifetime: "Included",
  },
  {
    feature: "One-click AI exam synthesis",
    core: "BYO prompt",
    monthly: "Unlimited",
    yearly: "Unlimited",
    lifetime: "Unlimited",
  },
  {
    feature: "Automated KaTeX & Mermaid decks",
    core: "Manual JSON",
    monthly: "Included",
    yearly: "Included",
    lifetime: "Included",
  },
  {
    feature: "Billing & guarantee",
    core: "No account required",
    monthly: "Cancel anytime",
    yearly: "$71.88/yr · Save 40%",
    lifetime: "Zero recurring fees",
  },
]

export interface LandingFaqItem {
  id: string
  question: string
  answer: string
}

export const LANDING_FAQS: LandingFaqItem[] = [
  {
    id: "faq-free",
    question: "How does pricing work?",
    answer:
      "The core Finalist engine is free forever with zero account wall. All 7 game modes, all 11 preloaded courses (848 questions and 324 flashcards), SM-2 flashcards, and unlimited BYO JSON imports cost $0. Finalist AI Pass is strictly optional for one-click server-side AI syllabus generation.",
  },
  {
    id: "faq-start",
    question: "How fast can I turn my lecture notes into a mock exam?",
    answer:
      "Copy our one-line JSON prompt, paste it with your syllabus into ChatGPT, Claude, or Gemini, and drop the result into the importer at /subjects. Finalist validates every question, hint, equation, and Mermaid diagram live in your browser.",
  },
  {
    id: "faq-storage",
    question: "Where is my study progress stored?",
    answer:
      "Everything runs local-first inside your browser storage for instant zero-latency transitions. Your imported banks, run grades, streaks, and SM-2 retention states stay private on your device.",
  },
  {
    id: "faq-stem",
    question: "Does Finalist support math proofs, diagrams, and Arabic RTL?",
    answer:
      "Yes. Questions natively render KaTeX equations, safe code traces, and strict-sandbox Mermaid flowcharts and state machines, alongside full Arabic RTL subject support.",
  },
  {
    id: "faq-share",
    question: "Can I share a generated bank with classmates?",
    answer:
      "Yes. Export any course as a compressed #share= URL or downloadable JSON file. Anyone who opens the link imports the exact deck in one click without signing up.",
  },
]
