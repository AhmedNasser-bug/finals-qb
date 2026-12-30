import test from "node:test";
import assert from "node:assert";
import {
  evaluateCondition,
  evaluateMidRunUnlocks,
  checkNewUnlocks,
  getNextSecretTeaser,
} from "./achievement-logic.ts";
import {
  DEFAULT_BASE_ACHIEVEMENTS,
  DEFAULT_SECRET_ACHIEVEMENTS,
  mergeSubjectWithDefaults,
} from "./achievement-defaults.ts";
import type {
  Achievement,
  AchievementCondition,
  FullSubjectData,
  GameState,
  Question,
  RunRecord,
} from "../types/mold-types.ts";

function createMockState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: "complete",
    mode: "practice",
    questions: [],
    currentIndex: 0,
    selectedOption: null,
    isRevealed: true,
    score: 0,
    streak: 0,
    bestStreak: 0,
    wrongAnswers: 0,
    answers: [],
    livesRemaining: 0,
    startTime: 0,
    elapsedSeconds: 0,
    perQuestionTimeLimit: 0,
    perQuestionTimeRemaining: 0,
    globalTimeLimit: 0,
    globalTimeRemaining: 0,
    hintsUsedTotal: 0,
    streakShieldActive: false,
    config: {
      mode: "practice",
      timeLimitEnabled: false,
      hintsEnabled: true,
      questionCount: 0,
      selectedCategory: null,
      subjectId: "subject-1",
    },
    ...overrides,
  };
}

function createMockRun(overrides: Partial<RunRecord> = {}): RunRecord {
  return {
    id: "run-1",
    date: new Date().toISOString(),
    mode: "practice",
    score: 100,
    correctAnswers: 10,
    totalQuestions: 10,
    timeTaken: 60,
    streak: 5,
    grade: "S+",
    ...overrides,
  };
}

test("evaluateCondition: accuracy_gte", () => {
  const condition: AchievementCondition = { type: "accuracy_gte", value: 80 };

  // 8/10 correct = 80% accuracy (>= 80% is true)
  assert.strictEqual(
    evaluateCondition(condition, createMockState({ score: 8, wrongAnswers: 2 }), []),
    true
  );

  // 7/10 correct = 70% accuracy (>= 80% is false)
  assert.strictEqual(
    evaluateCondition(condition, createMockState({ score: 7, wrongAnswers: 3 }), []),
    false
  );

  // Edge case: missing value falls back to 0
  const conditionNoValue: AchievementCondition = { type: "accuracy_gte" } as any;
  assert.strictEqual(
    evaluateCondition(conditionNoValue, createMockState({ score: 0, wrongAnswers: 10 }), []),
    true
  );
});

test("evaluateCondition: streak_gte", () => {
  const condition: AchievementCondition = { type: "streak_gte", value: 10 };

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ bestStreak: 10 }), []),
    true
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ bestStreak: 9 }), []),
    false
  );

  // Edge case: missing value falls back to 0
  const conditionNoValue: AchievementCondition = { type: "streak_gte" } as any;
  assert.strictEqual(
    evaluateCondition(conditionNoValue, createMockState({ bestStreak: 0 }), []),
    true
  );
});

test("evaluateCondition: mode_complete", () => {
  const condition: AchievementCondition = { type: "mode_complete", mode: "survival" };

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "survival" }), []),
    true
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "practice" }), []),
    false
  );
});

test("evaluateCondition: speedrun_under", () => {
  const condition: AchievementCondition = { type: "speedrun_under", mode: "speedrun", seconds: 120 };

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "speedrun", elapsedSeconds: 119 }), []),
    true
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "speedrun", elapsedSeconds: 120 }), []),
    true
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "speedrun", elapsedSeconds: 121 }), []),
    false
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "practice", elapsedSeconds: 100 }), []),
    false
  );

  // Edge case: missing seconds falls back to Infinity
  const conditionNoSeconds: AchievementCondition = { type: "speedrun_under", mode: "speedrun" } as any;
  assert.strictEqual(
    evaluateCondition(conditionNoSeconds, createMockState({ mode: "speedrun", elapsedSeconds: 999999 }), []),
    true
  );
});

test("evaluateCondition: no_hints", () => {
  const condition: AchievementCondition = { type: "no_hints", mode: "hardcore" };

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "hardcore", hintsUsedTotal: 0 }), []),
    true
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "hardcore", hintsUsedTotal: 1 }), []),
    false
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "practice", hintsUsedTotal: 0 }), []),
    false
  );
});

test("evaluateCondition: runs_gte", () => {
  const condition: AchievementCondition = { type: "runs_gte", value: 3 };
  const runs = [createMockRun(), createMockRun(), createMockRun()];

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), runs),
    true
  );

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), runs.slice(0, 2)),
    false
  );

  // Edge case: missing value falls back to 0
  const conditionNoValue: AchievementCondition = { type: "runs_gte" } as any;
  assert.strictEqual(
    evaluateCondition(conditionNoValue, createMockState(), []),
    true
  );
});

test("evaluateCondition: all_categories", () => {
  const condition: AchievementCondition = { type: "all_categories" };

  const notEnoughPracticeRuns = [
    createMockRun({ mode: "practice" }),
    createMockRun({ mode: "practice" }),
    createMockRun({ mode: "survival" }),
  ];

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), notEnoughPracticeRuns),
    false
  );

  const enoughPracticeRuns = [
    createMockRun({ mode: "practice" }),
    createMockRun({ mode: "practice" }),
    createMockRun({ mode: "practice" }),
    createMockRun({ mode: "survival" }),
  ];

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), enoughPracticeRuns),
    true
  );

  const distinctCategoryRuns = [
    createMockRun({ mode: "practice", selectedCategory: "finite-automata" }),
    createMockRun({ mode: "practice", selectedCategory: "regular-expressions" }),
    createMockRun({ mode: "practice", selectedCategory: "turing-machines" }),
  ];

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), distinctCategoryRuns),
    true
  );
});

test("evaluateCondition: all_unlocked", () => {
  const condition: AchievementCondition = { type: "all_unlocked" };

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), []),
    false // always returns false
  );
});

test("evaluateCondition: unknown type", () => {
  const condition = { type: "unknown_type_for_test" } as unknown as AchievementCondition;

  assert.strictEqual(
    evaluateCondition(condition, createMockState(), []),
    false // always returns false
  );
});

test("checkNewUnlocks: unlocks meta-achievement when all others are unlocked dynamically", () => {
  const achievements = [
    { id: "ach-1", title: "Ach 1", description: "Ach 1 desc", icon: "Zap", unlockedAt: 123 },
    { id: "ach-2", title: "Ach 2", description: "Ach 2 desc", icon: "Zap", unlockedAt: null }, // this one will unlock now
    { id: "custom-meta-id", title: "Meta", description: "Meta desc", icon: "Star", unlockedAt: null }
  ];

  const conditionMap: Record<string, AchievementCondition> = {
    "ach-1": { type: "runs_gte", value: 1 },
    "ach-2": { type: "runs_gte", value: 2 },
    "custom-meta-id": { type: "all_unlocked" }
  };

  // State is complete, we have 2 runs, which triggers ach-2
  const state = createMockState();
  const runs = [createMockRun(), createMockRun()];

  const unlocked = checkNewUnlocks(achievements as any, state, runs, conditionMap);

  // Both ach-2 and custom-meta-id should be unlocked
  assert.deepStrictEqual(unlocked, ["ach-2", "custom-meta-id"]);
});

function createMockQuestion(idx: number): Question {
  return {
    id: `q-${idx}`,
    type: "MCQ",
    difficulty: "Easy",
    category: "basics",
    question: `Question ${idx}`,
    options: [
      { label: "A", text: "One" },
      { label: "B", text: "Two" },
    ],
    answer: "A",
  };
}

function createMockSubject(achievements: FullSubjectData["achievements"]): FullSubjectData {
  return {
    id: "test-subj",
    name: "Test Subject",
    config: { title: "Test", description: "Test deck" },
    questions: [],
    flashcards: [],
    terminology: {},
    achievements,
  };
}

test("mergeSubjectWithDefaults: seeds base and secret achievements when empty", () => {
  const merged = mergeSubjectWithDefaults(createMockSubject([]));
  assert.strictEqual(
    merged.length,
    DEFAULT_BASE_ACHIEVEMENTS.length + DEFAULT_SECRET_ACHIEVEMENTS.length
  );
  assert.ok(merged.some((a) => a.id === "first-run"));
  assert.ok(merged.some((a) => a.id === "secret-night-owl" && a.secret === true));
});

test("mergeSubjectWithDefaults: appends missing secrets to non-empty subjects", () => {
  const custom = [
    {
      id: "custom-one",
      title: "Custom One",
      description: "Custom desc",
      icon: "Award",
      condition: { type: "runs_gte" as const, value: 1 },
    },
  ];
  const merged = mergeSubjectWithDefaults(createMockSubject(custom));
  assert.strictEqual(merged.length, 1 + DEFAULT_SECRET_ACHIEVEMENTS.length);
  assert.strictEqual(merged[0].id, "custom-one");
  assert.ok(merged.some((a) => a.id === "secret-flawless-speed" && a.secret === true));

  // Does not duplicate if subject already defines its own secret
  const withSecret = [
    ...custom,
    {
      id: "my-secret",
      title: "My Secret",
      description: "Hidden",
      icon: "Sparkles",
      secret: true,
      condition: { type: "runs_gte" as const, value: 2 },
    },
  ];
  assert.strictEqual(mergeSubjectWithDefaults(createMockSubject(withSecret)).length, 2);
});

test("evaluateCondition: no_hints works without mode restriction", () => {
  const condition: AchievementCondition = { type: "no_hints" };
  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "practice", hintsUsedTotal: 0 }), []),
    true
  );
  assert.strictEqual(
    evaluateCondition(condition, createMockState({ mode: "blitz", hintsUsedTotal: 1 }), []),
    false
  );
});

test("anti-cheese guard blocks early forfeit unlocks when questions are present", () => {
  const questions = Array.from({ length: 10 }, (_, i) => createMockQuestion(i));
  const earlyForfeit = createMockState({
    questions,
    score: 1,
    wrongAnswers: 0,
    hintsUsedTotal: 0,
    mode: "speedrun",
    elapsedSeconds: 5,
  });

  assert.strictEqual(
    evaluateCondition({ type: "accuracy_gte", value: 80 }, earlyForfeit, []),
    false
  );
  assert.strictEqual(
    evaluateCondition({ type: "no_hints" }, earlyForfeit, []),
    false
  );
  assert.strictEqual(
    evaluateCondition({ type: "speedrun_under", seconds: 60 }, earlyForfeit, []),
    false
  );
  assert.strictEqual(
    evaluateCondition({ type: "flawless_timed", value: 100 }, earlyForfeit, []),
    false
  );

  const validRun = createMockState({
    ...earlyForfeit,
    score: 3,
    wrongAnswers: 0,
  });
  assert.strictEqual(
    evaluateCondition({ type: "accuracy_gte", value: 80 }, validRun, []),
    true
  );
  assert.strictEqual(
    evaluateCondition({ type: "flawless_timed", value: 100 }, validRun, []),
    true
  );
});

test("evaluateCondition: night_owl checks late local hours and accuracy", () => {
  const cond: AchievementCondition = { type: "night_owl", value: 70 };
  const late = new Date(2026, 11, 29, 23, 15, 0);
  const early = new Date(2026, 11, 29, 3, 30, 0);
  const midday = new Date(2026, 11, 29, 13, 0, 0);

  assert.strictEqual(
    evaluateCondition(cond, createMockState({ score: 8, wrongAnswers: 2 }), [], late),
    true
  );
  assert.strictEqual(
    evaluateCondition(cond, createMockState({ score: 7, wrongAnswers: 3 }), [], early),
    true
  );
  assert.strictEqual(
    evaluateCondition(cond, createMockState({ score: 6, wrongAnswers: 4 }), [], late),
    false
  );
  assert.strictEqual(
    evaluateCondition(cond, createMockState({ score: 10, wrongAnswers: 0 }), [], midday),
    false
  );
});

test("evaluateCondition: flawless_timed and flashcards_complete", () => {
  const flawless: AchievementCondition = { type: "flawless_timed", value: 100 };
  assert.strictEqual(
    evaluateCondition(
      flawless,
      createMockState({ mode: "blitz", score: 5, wrongAnswers: 0, hintsUsedTotal: 0 }),
      []
    ),
    true
  );
  assert.strictEqual(
    evaluateCondition(
      flawless,
      createMockState({ mode: "blitz", score: 5, wrongAnswers: 0, hintsUsedTotal: 1 }),
      []
    ),
    false
  );
  assert.strictEqual(
    evaluateCondition(
      flawless,
      createMockState({ mode: "practice", score: 5, wrongAnswers: 0, hintsUsedTotal: 0 }),
      []
    ),
    false
  );

  const fc: AchievementCondition = { type: "flashcards_complete", value: 1 };
  assert.strictEqual(
    evaluateCondition(fc, createMockState({ mode: "flashcards", score: 4 }), []),
    true
  );
  assert.strictEqual(
    evaluateCondition(fc, createMockState({ mode: "practice", score: 4 }), []),
    false
  );
});

test("evaluateMidRunUnlocks and DEFAULT_CONDITION_MAP fallback", () => {
  const list: Achievement[] = [
    { id: "streak-5", title: "Five", description: "5 streak", icon: "Flame", unlockedAt: null },
    {
      id: "secret-comeback-shield",
      title: "Unbroken Eight",
      description: "8 streak",
      icon: "Shield",
      secret: true,
      teaser: "Hold an unbroken chain...",
      unlockedAt: null,
    },
    { id: "first-run", title: "First", description: "1 run", icon: "Award", unlockedAt: null },
  ];

  // Even with empty conditionMap, fallback resolves streak-5 & secret-comeback-shield
  assert.deepStrictEqual(
    evaluateMidRunUnlocks(list, createMockState({ phase: "playing", streak: 5 }), {}),
    ["streak-5"]
  );
  assert.deepStrictEqual(
    evaluateMidRunUnlocks(list, createMockState({ phase: "playing", streak: 8 }), {}),
    ["streak-5", "secret-comeback-shield"]
  );
});

test("getNextSecretTeaser returns first locked secret teaser or null", () => {
  const withSecret: Achievement[] = [
    { id: "a", title: "A", description: "A", icon: "Award", unlockedAt: null },
    {
      id: "s1",
      title: "S1",
      description: "D1",
      icon: "Moon",
      secret: true,
      teaser: "Night teaser",
      unlockedAt: "2026-12-29T00:00:00.000Z",
    },
    {
      id: "s2",
      title: "S2",
      description: "D2",
      icon: "Zap",
      secret: true,
      teaser: "Speed teaser",
      unlockedAt: null,
    },
  ];
  assert.strictEqual(getNextSecretTeaser(withSecret), "Speed teaser");
  assert.strictEqual(
    getNextSecretTeaser(withSecret.map((a) => ({ ...a, unlockedAt: "2026-12-29T00:00:00.000Z" }))),
    null
  );
});

test("checkNewUnlocks ignores locked secrets for all_unlocked meta achievement", () => {
  const achievements: Achievement[] = [
    { id: "ach-1", title: "Ach 1", description: "Ach 1 desc", icon: "Zap", unlockedAt: null },
    {
      id: "secret-night-owl",
      title: "Midnight Scholar",
      description: "Late night",
      icon: "Moon",
      secret: true,
      teaser: "Late...",
      unlockedAt: null,
    },
    { id: "grand-master", title: "Master", description: "All", icon: "Star", unlockedAt: null },
  ];
  const conditionMap: Record<string, AchievementCondition> = {
    "ach-1": { type: "runs_gte", value: 1 },
    "secret-night-owl": { type: "night_owl", value: 70 },
    "grand-master": { type: "all_unlocked" },
  };
  const daytime = new Date(2026, 11, 29, 12, 0, 0);
  const unlocked = checkNewUnlocks(achievements, createMockState(), [createMockRun()], conditionMap, daytime);
  assert.deepStrictEqual(unlocked, ["ach-1", "grand-master"]);
});

