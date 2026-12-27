import type { Reviewed } from "@/lib/games/materials";

// Shared types and rules for Word Guess (server and browser).

export const WORD_LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type WordLevel = (typeof WORD_LEVELS)[number];

export const levelNames: Record<WordLevel, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "Intermediate",
  B2: "Upper intermediate",
  C1: "Advanced",
};

export const MIN_LETTERS = 4;
export const MAX_LETTERS = 8;

/** The games that teachers add words to. */
export type WordGame = "word-guess" | "vocabulary-match";

export type GuessWord = {
  id: string;
  /** Lower case, letters only. */
  word: string;
  level: WordLevel;
  meaningBn: string;
  /** Simple English meaning. Empty when the teacher added none. */
  meaning: string;
  example: string;
  /** A word or short phrase with the same meaning, and its Bangla. Empty when there is no close one. */
  synonym: string;
  synonymBn: string;
};

/** One uploaded word, with who added it. */
export type UploadedWord = GuessWord & Reviewed & { createdBy: { id: string; name: string }; createdAt: Date };

/** Everything a word means, to keep two right answers out of the same question. */
export const senses = (item: GuessWord) => new Set([item.word, item.synonym, ...item.meaningBn.split(","), ...item.synonymBn.split(",")].map((text) => text.trim()).filter(Boolean));

/** The example with a gap where the word is. Null when the example doesn't have the word. */
export function gapSentence({ word, example }: Pick<GuessWord, "word" | "example">) {
  const parts = example.split(new RegExp(`\\b${word}\\b`, "i"));
  return parts.length > 1 ? parts.join("_____") : null;
}

/** Words in one learning session. */
export const LESSON_WORDS = 5;

/** One place in a typed word. right: correct. wrong: another letter belongs here. extra: one letter too many. missing: a letter was left out. */
export type SpellingPart = { kind: "right" | "wrong" | "extra" | "missing"; typed: string; letter: string };

/** Lines a typed word up with the right spelling with as few differences as possible (edit distance). */
export function compareSpelling(typed: string, word: string): SpellingPart[] {
  // cost[i][j]: differences between the rest of typed from i and the rest of word from j.
  const cost = Array.from({ length: typed.length + 1 }, () => new Array<number>(word.length + 1).fill(0));
  for (let i = typed.length; i >= 0; i--)
    for (let j = word.length; j >= 0; j--) {
      if (i === typed.length || j === word.length) cost[i][j] = typed.length - i + word.length - j;
      else cost[i][j] = Math.min(cost[i + 1][j + 1] + (typed[i] === word[j] ? 0 : 1), cost[i + 1][j] + 1, cost[i][j + 1] + 1);
    }
  const parts: SpellingPart[] = [];
  let i = 0;
  let j = 0;
  while (i < typed.length || j < word.length) {
    const both = i < typed.length && j < word.length;
    if (both && typed[i] === word[j] && cost[i][j] === cost[i + 1][j + 1]) parts.push({ kind: "right", typed: typed[i++], letter: word[j++] });
    else if (both && cost[i][j] === cost[i + 1][j + 1] + 1) parts.push({ kind: "wrong", typed: typed[i++], letter: word[j++] });
    else if (i < typed.length && cost[i][j] === cost[i + 1][j] + 1) parts.push({ kind: "extra", typed: typed[i++], letter: "" });
    else parts.push({ kind: "missing", typed: "", letter: word[j++] });
  }
  return parts;
}
