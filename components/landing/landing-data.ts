export interface LandingFeatureItem {
  num: string
  tag: string
  title: string
  description: string
  image: string
  alt: string
}

export const LANDING_FEATURES: LandingFeatureItem[] = [
  {
    num: "#1",
    tag: "REHEARSE",
    title: "Seven Exam Modes",
    description:
      "Speedrun, Blitz, Hardcore, Survival, Practice, Flashcards, and Full Revision on one course file. Train under real clock pressure before finals morning.",
    image: "/landing/feat-speed.webp",
    alt: "Halftone mechanical stopwatch splitting into motion trails",
  },
  {
    num: "#2",
    tag: "REMEMBER",
    title: "SM-2 Spaced Retrieval",
    description:
      "Tracks exponential forgetting and flags hesitant answers above 7,000 ms so fragile concepts resurface automatically before they lapse.",
    image: "/landing/feat-memory.webp",
    alt: "Scanline classical bust intersected by ascending amber memory curves",
  },
  {
    num: "#3",
    tag: "RENDER",
    title: "KaTeX & Mermaid STEM",
    description:
      "Native block equations, code traces, and sandboxed state diagrams sit directly beside every question stem with zero broken formatting.",
    image: "/landing/feat-stem.webp",
    alt: "Engraved wireframe polyhedron and drafting compass with state arcs",
  },
  {
    num: "#4",
    tag: "OWN",
    title: "Plain JSON Courses",
    description:
      "Every subject lives in an open local JSON schema inside your browser. Generate banks with any LLM at zero cost and keep them forever.",
    image: "/landing/feat-json.webp",
    alt: "Architectural blueprint book and key beside isometric vaults",
  },
  {
    num: "#5",
    tag: "SHARE",
    title: "One-Link Cohort Decks",
    description:
      "Compress an entire 200-question bank into a single share URL or QR card. One classmate builds the deck; the whole lecture hall drills it offline.",
    image: "/landing/feat-share.webp",
    alt: "Radiant geometric prism transmitting halftone constellation waves",
  },
  {
    num: "#6",
    tag: "FOCUS",
    title: "10 Themes & A4 Print",
    description:
      "Switch from Amber Phosphor to Paper Mono across four distraction-free layouts, study Arabic RTL courses natively, or print clean exam sheets.",
    image: "/landing/feat-focus.webp",
    alt: "Classical architectural arch illuminated by a focused amber beam",
  },
]

export const QUICKSTART_AI_PROMPT = `Generate a valid Finalist FullSubjectData JSON object for "[YOUR COURSE]".
Keys: id (kebab-case), name, config { title, description, version: "1.0" }, questions[], flashcards[], terminology{}, achievements[].
Each question: id, type ("MCQ" | "TrueFalse"), difficulty ("Easy" | "Medium" | "Hard"), category, question, options (4 equal-length A-D), answer, hint, explanation. Use $$...$$ for KaTeX and optional Mermaid in "diagram".`

export const PRELOADED_HIGHLIGHTS = [
  { id: "system-programming", label: "System Programming", count: "200 Qs" },
  { id: "advanced-programming", label: "Advanced Programming", count: "200 Qs" },
  { id: "robotics-engineering", label: "Robotics Engineering", count: "160 Qs" },
  { id: "human-computer-interaction", label: "HCI", count: "60 Qs" },
  { id: "feasibility-study", label: "Feasibility (Arabic RTL)", count: "20 Qs" },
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
    feature: "All 7 study modes & 693 sample Qs",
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
      "The core Finalist engine is free forever with zero account wall. All 7 game modes, all 9 preloaded courses (693 questions and 239 flashcards), SM-2 flashcards, and unlimited BYO JSON imports cost $0. Finalists AI Pass is strictly optional for one-click server-side AI syllabus generation.",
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
      "Yes. Export any course as a compressed #share= URL or scannable QR code. Anyone who opens the link imports the exact deck in one click without signing up.",
  },
]

export const DASH_CHAPTERS = [
  { id: "hero", label: "Top" },
  { id: "features", label: "Capabilities" },
  { id: "workspace", label: "Workspace" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQs" },
]
