import { plainText, toBlocks, toSections, type Block } from "@/lib/learning/rich-text";
import type { Lesson, Mistake, PublicQuestion } from "@/lib/learning/types";

// Turns a lesson's text into short interactive steps. Nothing extra has to be written:
// lists become flip cards and a matching game, and common mistakes become small challenges.
// Lessons that teachers write in the dashboard get the same treatment.

export type Pair = { term: string; meaning: string };

export type LessonStep =
  | { kind: "intro" }
  | { kind: "learn"; title: string; blocks: (Block | { type: "cards"; pairs: Pair[] })[] }
  | { kind: "bangla"; blocks: Block[] }
  | { kind: "match"; pairs: Pair[] }
  | { kind: "spot"; mistake: Mistake; betterFirst: boolean }
  | { kind: "build"; sentence: string; words: string[] }
  | { kind: "question"; question: PublicQuestion; number: number; total: number }
  | { kind: "finish" };

/** The part of a lesson the browser needs. Quiz answers stay on the server. */
export type PlayerLesson = Pick<Lesson, "id" | "title" | "titleBn" | "minutes" | "body" | "bodyBn" | "mistakes" | "link"> & { quiz: PublicQuestion[] };

/** The same text always gives the same number, so the server and the browser agree on the order. */
function hash(text: string) {
  let value = 7;
  for (const char of text) value = (value * 31 + char.codePointAt(0)!) >>> 0;
  return value;
}

export function shuffle<T>(items: T[], seed: string): T[] {
  const list = [...items];
  let value = hash(seed) || 1;
  for (let i = list.length - 1; i > 0; i--) {
    value = (value * 1103515245 + 12345) & 0x7fffffff;
    const j = Math.floor((value / 0x80000000) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** "**Skim**: read fast" or "get → **receive**" becomes a pair. */
export function toPair(item: string): Pair | null {
  const match = item.match(/^(.{1,64}?)(?::\s+|\s+(?:→|=)\s+)(.+)$/);
  return match ? { term: match[1].trim(), meaning: match[2].trim() } : null;
}

const DAYS = /^(sat|sun|mon|tue|wed|thu|fri)/i;

/** Pairs for the matching game: short, and clear enough to have one right answer. */
function gamePairs(cards: Pair[]) {
  const seen = new Set<string>();
  const good = cards.filter(({ term, meaning }) => {
    const left = plainText(term).toLowerCase();
    const right = plainText(meaning).toLowerCase();
    if (left.length > 40 || right.length > 90 || DAYS.test(left) || seen.has(left) || seen.has(right)) return false;
    seen.add(left).add(right);
    return true;
  });
  return good.length >= 3 ? good.slice(0, 5) : [];
}

/** Sentences for "put the words in order": one clear English sentence of 4 to 9 words. */
function buildable(sentence: string) {
  const words = sentence.split(/\s+/);
  return /^[A-Z][^/…=()"“”]*[.?]$/.test(sentence) && words.length >= 4 && words.length <= 9;
}

export function toSteps(lesson: PlayerLesson): LessonStep[] {
  const steps: LessonStep[] = [{ kind: "intro" }];
  const cards: Pair[] = [];

  for (const section of toSections(lesson.body)) {
    const blocks = toBlocks(section.text).map((block) => {
      const pairs = block.type === "ul" ? block.items.map(toPair) : [];
      if (pairs.length < 3 || pairs.some((pair) => !pair)) return block;
      cards.push(...(pairs as Pair[]));
      return { type: "cards" as const, pairs: pairs as Pair[] };
    });
    steps.push({ kind: "learn", title: section.title, blocks });
  }
  if (lesson.bodyBn.trim()) steps.push({ kind: "bangla", blocks: toBlocks(lesson.bodyBn.replace(/^## (.+)$/gm, "**$1**\n")) });

  const pairs = gamePairs(cards);
  if (pairs.length) steps.push({ kind: "match", pairs });

  for (const mistake of lesson.mistakes.slice(0, 4)) {
    steps.push({ kind: "spot", mistake, betterFirst: hash(mistake.right) % 2 === 0 });
  }
  const sentence = lesson.mistakes.map((item) => item.right).find(buildable);
  if (sentence) {
    const words = sentence.split(/\s+/);
    let mixed = shuffle(words, sentence);
    if (mixed.join(" ") === sentence) mixed = [...words].reverse();
    steps.push({ kind: "build", sentence, words: mixed });
  }

  lesson.quiz.forEach((question, index) => steps.push({ kind: "question", question, number: index + 1, total: lesson.quiz.length }));
  steps.push({ kind: "finish" });
  return steps;
}
