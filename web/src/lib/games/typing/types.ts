import type { Reviewed } from "@/lib/games/materials";

// Shared types for the typing games (server and browser).

/** The 3 game modes. */
export const GAME_MODES = ["read-type", "daily", "write"] as const;
export type GameMode = (typeof GAME_MODES)[number];

/** An important word with its Bangla meaning. */
export type KeyWord = {
  word: string;
  meaningBn: string;
};

/** One passage uploaded by a teacher (or a demo). Stored in "typing_exercises". */
export type TypingExercise = Pick<Reviewed, "review" | "reviewNote"> & {
  id: string;
  slug: string;
  title: string;
  /** The English paragraph students read and type. */
  passage: string;
  /** The Bangla meaning of the paragraph (optional). */
  passageBn: string;
  keyWords: KeyWord[];
  /** Questions that help students write their own version (optional). */
  questions: string[];
  /** Position in Read & Type. Demos are 1, 2, 3; new uploads go to the end. */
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
  /** Word positions that had a wrong key, one entry per wrong key (fixed or not). */
  troubleWords: number[];
};

export type TypingStats = {
  wpm: number;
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
  /** Days in a row, with today included. */
  streak: number;
};
