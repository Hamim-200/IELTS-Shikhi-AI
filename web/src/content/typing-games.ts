import type { GameMode, TypingLevel } from "@/lib/games/typing/types";

// All wording for the typing games: mode cards, rules, level names and the learning cycle.

/** Speed Challenge length in seconds (the server uses the same number). */
export const SPEED_SECONDS = 60;

export type ModeInfo = {
  id: GameMode;
  title: string;
  short: string;
  rules: string[];
  /** Needs an exercise picked from the path (Daily and Mixed choose their own text). */
  needsExercise: boolean;
};

export const gameModes: Record<GameMode, ModeInfo> = {
  "read-type": {
    id: "read-type",
    title: "Read & Type",
    short: "Read a meaningful paragraph, learn its words, type it, then write your own.",
    rules: [
      "Read the sample and the vocabulary first.",
      "Type the paragraph exactly, with the same capitals and punctuation.",
      "Finish with 70% accuracy or more to open the next exercise.",
    ],
    needsExercise: true,
  },
  vocab: {
    id: "vocab",
    title: "Vocabulary Challenge",
    short: "Type each new word while its English and Bangla meaning is on screen.",
    rules: ["The meaning of the current word is shown above the box.", "Every word typed fully right counts for missions and badges."],
    needsExercise: true,
  },
  speed: {
    id: "speed",
    title: "Speed Challenge",
    short: `Type as much as you can in ${SPEED_SECONDS} seconds. Accuracy still decides your XP.`,
    rules: [`The clock starts at your first key and stops after ${SPEED_SECONDS} seconds.`, "Below 80% accuracy you earn very little XP."],
    needsExercise: true,
  },
  complete: {
    id: "complete",
    title: "Sentence Completion",
    short: "Fill the missing word in sentences from the lesson.",
    rules: ["Type the missing word for each sentence.", "Capital letters and a final full stop don't matter."],
    needsExercise: true,
  },
  write: {
    id: "write",
    title: "Write Your Own",
    short: "Read a sample, then write your own version and get an AI review.",
    rules: ["Reach the minimum number of words.", "Use words from the vocabulary list.", "Rewrite after the review for bonus XP."],
    needsExercise: true,
  },
  daily: {
    id: "daily",
    title: "Daily Challenge",
    short: "A new exercise every day, the same for everyone. Double XP the first time.",
    rules: ["Changes at midnight (Bangladesh time).", "Double XP for your first good round today."],
    needsExercise: false,
  },
  mixed: {
    id: "mixed",
    title: "Mixed Practice",
    short: "Random words, sentences and a short paragraph from exercises you've opened.",
    rules: ["A new mix every time.", "Good for revision before moving on."],
    needsExercise: false,
  },
};

export const modeOrder: GameMode[] = ["read-type", "daily", "vocab", "speed", "complete", "write", "mixed"];

export const levelLabels: Record<TypingLevel, { label: string; cefr: string }> = {
  beginner: { label: "Beginner", cefr: "A1" },
  elementary: { label: "Elementary", cefr: "A2" },
  intermediate: { label: "Intermediate", cefr: "B1" },
  "upper-intermediate": { label: "Upper-intermediate", cefr: "B2" },
  advanced: { label: "Advanced", cefr: "C1" },
};

/** READ → UNDERSTAND → TYPE → LEARN → CREATE */
export const cycleSteps = [
  { id: "read", label: "Read" },
  { id: "understand", label: "Understand" },
  { id: "type", label: "Type" },
  { id: "learn", label: "Learn" },
  { id: "create", label: "Create" },
] as const;

export const gamesCopy = {
  hubTitle: "Typing games",
  hubText: "Read, understand, type, learn and create. Accuracy and steady practice earn the most XP.",
  pathTitle: "Your exercise path",
  pathText: "Exercises open one by one. Finish one with 70% accuracy or more to open the next.",
  emptyPath: "No exercises yet. Your teacher's uploads will appear here.",
  lockedHint: "Finish the exercise before this one to open it.",
  noAi: "AI review isn't switched on yet. Your writing is saved, and your teacher can read it.",
  aiFailed: "The AI couldn't review this right now. Your writing is saved. Try again in a minute.",
  aiNote: "AI feedback can make mistakes. Practice scores are not IELTS band scores.",
  pasteBlocked: "Pasting is off here. Type it yourself, that's how you learn.",
};
