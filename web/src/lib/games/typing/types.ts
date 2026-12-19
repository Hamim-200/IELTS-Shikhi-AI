// Shared types and fixed lists for the typing games (server and browser).

export const TYPING_LEVELS = ["beginner", "elementary", "intermediate", "upper-intermediate", "advanced"] as const;
export type TypingLevel = (typeof TYPING_LEVELS)[number];

export const TYPING_CATEGORIES = [
  "Everyday English",
  "IELTS Speaking",
  "IELTS Writing",
  "Grammar in use",
  "Vocabulary builder",
] as const;
export type TypingCategory = (typeof TYPING_CATEGORIES)[number];

/** Game modes. Each one is a page at /dashboard/games/typing/<mode>. */
export const GAME_MODES = ["read-type", "vocab", "speed", "complete", "write", "daily", "mixed"] as const;
export type GameMode = (typeof GAME_MODES)[number];

export type VocabItem = {
  word: string;
  meaningEn: string;
  /** Optional Bangla meaning. */
  meaningBn?: string;
  example?: string;
};

export type Expression = {
  phrase: string;
  meaningEn?: string;
  meaningBn?: string;
};

/** One sentence with a missing word or phrase, written as "___" in the sentence. */
export type CompletionItem = {
  sentence: string;
  answer: string;
  /** Other answers that are also right, for example "I'm" and "I am". */
  alternatives?: string[];
};

export type WritingTask = {
  prompt: string;
  minWords: number;
  hints: string[];
};

/** One exercise as the pages use it. Stored in the "typing_exercises" collection. */
export type TypingExercise = {
  id: string;
  slug: string;
  title: string;
  category: TypingCategory;
  subcategory: string;
  level: TypingLevel;
  /** The sample paragraph students read and type. */
  passage: string;
  estimatedMinutes: number;
  vocabulary: VocabItem[];
  expressions: Expression[];
  grammarTips: string[];
  objectives: string[];
  instructions: string;
  completions: CompletionItem[];
  writingTask: WritingTask | null;
  status: "draft" | "published";
  /** Position in the student path. Demos are 1, 2, 3; new uploads go to the end. */
  order: number;
  isDemo: boolean;
  createdBy: { id: string; name: string } | null;
  createdAt: Date;
  updatedAt: Date;
};

/** What the typing box reports when a round ends. The server checks it again. */
export type TypingRoundInput = {
  typed: string;
  durationMs: number;
  keystrokes: number;
  errorKeystrokes: number;
  /** Word positions (in the target text) that had at least one wrong key, even if fixed later. */
  troubleWords: number[];
};

export type TypingStats = {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  durationMs: number;
  correctChars: number;
  totalChars: number;
  uncorrectedErrors: number;
  correctedErrors: number;
  completed: boolean;
  /** Words with mistakes, most frequent first. */
  mistakes: { word: string; count: number }[];
};

export type XpLine = { label: string; xp: number };

export type RoundReward = {
  xp: number;
  lines: XpLine[];
  newBadges: string[];
  level: number;
  leveledUp: boolean;
  unlockedNext: boolean;
  personalBest: boolean;
};
