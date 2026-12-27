import type { WordLevel } from "@/lib/games/word-guess/types";

// Shared types and rules of Sentence Builder (server and browser).

/** One part of a sentence pattern, like "who", with its Bangla (empty when a teacher wrote only English). */
export type PatternPart = { en: string; bn: string };

export type Sentence = {
  /** The bricks in the right order. The first has the capital letter, the last has the full stop. */
  bricks: string[];
  bangla: string;
  /** A brick that doesn't belong, usually the wrong form of a word. */
  spare: string;
};

/** Five sentences with the same grammar. One building teaches one pattern. */
export type Pattern = {
  id: string;
  level: WordLevel;
  name: string;
  parts: PatternPart[];
  tip: string;
  sentences: Sentence[];
};

/** Sentences in one building: one for each floor. */
export const FLOORS = 5;

/** Splits a sentence into bricks: at each "/" when there is one, otherwise at each space. */
export const toBricks = (sentence: string) =>
  sentence
    .split(sentence.includes("/") ? "/" : /\s+/)
    .map((brick) => brick.trim().replace(/\s+/g, " "))
    .filter(Boolean);

/** How many bricks are right, counted from the start of the sentence. */
export function rightFromStart(placed: string[], bricks: string[]) {
  const wrong = placed.findIndex((text, i) => text !== bricks[i]);
  return wrong < 0 ? placed.length : wrong;
}
