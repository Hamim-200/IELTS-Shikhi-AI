import type { TypingExercise } from "@/lib/games/typing/types";

// Text helpers for the typing games. Pure functions, used on the server and in the browser.

export const GAME_TIME_ZONE = "Asia/Dhaka";

/** Makes text easy to type: straight quotes, simple dashes, single spaces, no line breaks. */
export function normalizeTypingText(text: string) {
  return text
    .replace(/[\u2018\u2019\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201F\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function splitSentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

/** The words of the target text, in order. Word n starts after the n-th space. */
export function targetWords(target: string) {
  return target.split(" ");
}

/** Which word (by position) the character at `index` belongs to. */
export function wordIndexAt(target: string, index: number) {
  let count = 0;
  for (let i = 0; i < index && i < target.length; i++) if (target[i] === " ") count++;
  return count;
}

/** A word without the punctuation around it, for showing mistakes. */
export function cleanWord(word: string) {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

/** Rough minutes for a passage: reading at ~120 wpm plus typing at ~20 wpm, plus a minute for the rest. */
export function suggestMinutes(passage: string) {
  const words = countWords(passage);
  return Math.max(2, Math.round(words / 120 + words / 20 + 1));
}

/** Small seeded random number generator, so the server can rebuild the same "random" text. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** "2026-12-19" in Bangladesh time. Streaks and daily missions use this day. */
export function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: GAME_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** The Monday of the week (Bangladesh time) as "2026-12-14". Weekly challenges and leaderboards use it. */
export function weekKey(date = new Date()) {
  const day = new Date(`${dayKey(date)}T00:00:00Z`);
  const offset = (day.getUTCDay() + 6) % 7; // Monday = 0
  day.setUTCDate(day.getUTCDate() - offset);
  return day.toISOString().slice(0, 10);
}

/** The day before a day key. */
export function previousDay(key: string) {
  const day = new Date(`${key}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

/** The same number for everyone on the same day, so everyone gets the same daily challenge. */
export function daySeed(key = dayKey()) {
  return hashString(key);
}

/** Vocabulary Challenge: the words to type, one after another. */
export function buildVocabTarget(exercise: Pick<TypingExercise, "vocabulary">) {
  return normalizeTypingText(exercise.vocabulary.map((item) => item.word).join(" "));
}

export type MixedSegment = { kind: "words" | "sentence" | "paragraph"; text: string };

/** Mixed Practice: 5 words, 2 sentences and 1 short paragraph from the exercises the student has opened. */
export function buildMixedSegments(exercises: Pick<TypingExercise, "passage" | "vocabulary">[], seed: number): MixedSegment[] {
  if (!exercises.length) return [];
  const random = seededRandom(seed);
  const words = shuffle(
    [...new Set(exercises.flatMap((exercise) => exercise.vocabulary.map((item) => item.word)))],
    random,
  ).slice(0, 5);
  const sentencesByExercise = exercises.map((exercise) => splitSentences(exercise.passage));
  const sentences = shuffle(sentencesByExercise.flat(), random).slice(0, 2);
  const source = sentencesByExercise[Math.floor(random() * sentencesByExercise.length)];
  const start = Math.floor(random() * Math.max(1, source.length - 2));
  const paragraph = source.slice(start, start + 3).join(" ");

  const segments: MixedSegment[] = [];
  if (words.length) segments.push({ kind: "words", text: words.join(" ") });
  for (const sentence of sentences) segments.push({ kind: "sentence", text: sentence });
  if (paragraph) segments.push({ kind: "paragraph", text: paragraph });
  return segments.map((segment) => ({ ...segment, text: normalizeTypingText(segment.text) }));
}

export function joinSegments(segments: MixedSegment[]) {
  return segments.map((segment) => segment.text).join(" ");
}

/** Picks today's Daily Challenge from the published exercises. */
export function pickDaily<T>(items: T[], key = dayKey()) {
  return items.length ? items[daySeed(key) % items.length] : undefined;
}

/** True when an answer matches, ignoring capital letters, extra spaces and a final full stop. */
export function answerMatches(given: string, answers: string[]) {
  const clean = (text: string) => normalizeTypingText(text).toLowerCase().replace(/[.!?]$/, "");
  const value = clean(given);
  return value.length > 0 && answers.some((answer) => clean(answer) === value);
}
