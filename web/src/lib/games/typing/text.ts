// Text and date helpers for the typing games. Pure functions, used on the server and in the browser.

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

/** Small seeded random number generator (same missions for everyone on the same day). */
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

export function hashString(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** "2026-12-19" in Bangladesh time. Streaks and daily missions use this day. */
export function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: GAME_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** The Monday of the week (Bangladesh time), for the weekly challenge and leaderboard. */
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
