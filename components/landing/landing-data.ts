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

export const QUICKSTART_AI_PROMPT = `Help me turn my course notes for "[YOUR COURSE]" into a clean practice deck with balanced multiple-choice questions, hints, concise explanations, and quick revision flashcards.`

export const STUDY_MODES_LIST = [
  { name: "Speedrun", tag: "TIMED RUN", desc: "Fixed countdown pressure against the full bank." },
  { name: "Blitz", tag: "QUICK SPRINT", desc: "Rapid-fire daily cognitive warm-up." },
  { name: "Hardcore", tag: "HARD ONLY", desc: "Strips easy stems so only tough edge cases remain." },
  { name: "Survival", tag: "3 LIVES", desc: "Escalating exam tension with limited mistakes." },
  { name: "Practice", tag: "UNTIMED", desc: "Isolate weak syllabus chapters with guided hints." },
  { name: "Flashcards", tag: "ADAPTIVE", desc: "Smart review scheduling tuned to your recall pace." },
  { name: "Full Revision", tag: "ORDERED", desc: "Complete syllabus coverage from basics to finals." },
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
    core: "Self-imported & starter decks",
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
    core: "Bring your own",
    monthly: "Unlimited",
    yearly: "Unlimited",
    lifetime: "Unlimited",
  },
  {
    feature: "Math equations & visual diagrams",
    core: "Starter support",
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
      "The core Finalist workspace is free forever with zero account wall. All 7 study modes, all 11 starter courses (848 questions and 324 flashcards), adaptive review cards, and custom imports cost $0. Finalist AI Pass is optional for one-click automated course deck creation.",
  },
  {
    id: "faq-start",
    question: "How fast can I turn my lecture notes into a mock exam?",
    answer:
      "Pick a course name and goal in our 2-step deck creator, bring your notes or AI-drafted deck into /subjects, and start rehearsing right away.",
  },
  {
    id: "faq-storage",
    question: "Where is my study progress stored?",
    answer:
      "Your decks, grades, and daily streaks stay private right on your device for instant, distraction-free study sessions.",
  },
  {
    id: "faq-stem",
    question: "Does Finalist support math proofs, diagrams, and Arabic RTL?",
    answer:
      "Yes. Questions cleanly render equations, code traces, interactive study diagrams, and full Arabic right-to-left courses.",
  },
  {
    id: "faq-share",
    question: "Can I share a generated bank with classmates?",
    answer:
      "Yes. Generate a single share link or downloadable course packet so classmates can open the exact deck in one click without signing up.",
  },
]
