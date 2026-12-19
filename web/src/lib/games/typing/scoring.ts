import { cleanWord } from "@/lib/games/typing/text";
import type { GameMode, TypingRoundInput, TypingStats, XpLine } from "@/lib/games/typing/types";

// Speed, accuracy and XP rules. Pure functions, so the server can check every round itself
// and the numbers the student sees are the same ones that are saved.

/** Rounds per exercise and mode per day that still earn XP. Stops farming one easy text. */
export const XP_ROUNDS_PER_DAY = 3;
/** Writing with at least this many words gets full XP. */
export const MIN_WRITING_WORDS = 50;
/** Faster than this is treated as a bad request. */
const MAX_WPM = 220;

export function computeStats(target: string, input: TypingRoundInput): TypingStats | null {
  const typed = input.typed.slice(0, target.length);
  const durationMs = Math.max(1000, Math.round(input.durationMs));
  let correctChars = 0;
  const words = target.split(" ");
  // One entry per wrong key, including mistakes fixed later with Backspace.
  const errorWords = new Map<number, number>();
  for (const index of input.troubleWords.slice(0, 2000)) {
    if (Number.isInteger(index) && index >= 0 && index < words.length) {
      errorWords.set(index, (errorWords.get(index) ?? 0) + 1);
    }
  }

  // Words still wrong at the end count at least once.
  let wordIndex = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correctChars++;
    else if (!errorWords.has(wordIndex)) errorWords.set(wordIndex, 1);
    if (target[i] === " ") wordIndex++;
  }

  const uncorrectedErrors = typed.length - correctChars;
  const keystrokes = Math.max(Math.round(input.keystrokes), typed.length, 1);
  const errorKeystrokes = Math.min(keystrokes, Math.max(Math.round(input.errorKeystrokes), uncorrectedErrors));
  const minutes = durationMs / 60_000;
  const wpm = Math.round(correctChars / 5 / minutes);
  if (wpm > MAX_WPM) return null;

  const counts = new Map<string, number>();
  for (const [index, count] of errorWords) {
    const word = cleanWord(words[index] ?? "");
    if (word) counts.set(word, (counts.get(word) ?? 0) + count);
  }

  return {
    wpm,
    accuracy: Math.round(((keystrokes - errorKeystrokes) / keystrokes) * 1000) / 10,
    durationMs,
    correctChars,
    totalChars: target.length,
    uncorrectedErrors,
    correctedErrors: Math.max(0, errorKeystrokes - uncorrectedErrors),
    completed: typed.length === target.length,
    mistakes: [...counts]
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
  };
}

/** Accuracy decides most of the XP. Fast but careless typing earns little. */
export function accuracyMultiplier(accuracy: number) {
  if (accuracy >= 98) return 1.5;
  if (accuracy >= 95) return 1.25;
  if (accuracy >= 90) return 1;
  if (accuracy >= 80) return 0.6;
  return 0.25;
}

export type RoundXpContext = {
  mode: GameMode;
  /** First time this passage is finished in Read & Type. */
  firstCompletion: boolean;
  /** The first Daily Challenge finished today. */
  dailyBonus: boolean;
  /** XP-earning rounds already played today for this passage and mode. */
  roundsToday: number;
  /** Streak day count, given on the first good round of the day. */
  streakDays: number;
  firstGoodRoundToday: boolean;
};

export function roundXp(stats: TypingStats, ctx: RoundXpContext): { xp: number; lines: XpLine[] } {
  if (!stats.completed) return { xp: 0, lines: [{ label: "Finish the passage to earn XP", xp: 0 }] };
  if (ctx.roundsToday >= XP_ROUNDS_PER_DAY) {
    return { xp: 0, lines: [{ label: `Practice round (XP is given ${XP_ROUNDS_PER_DAY} times per passage a day)`, xp: 0 }] };
  }

  const lines: XpLine[] = [];
  const words = stats.correctChars / 5;
  const base = 10 + Math.min(30, Math.round(words / 4));
  const multiplier = accuracyMultiplier(stats.accuracy);
  lines.push({ label: `Passage typed (${Math.round(words)} words)`, xp: base });
  const accuracyXp = Math.round(base * multiplier) - base;
  if (accuracyXp !== 0) lines.push({ label: `Accuracy ${stats.accuracy}% (x${multiplier})`, xp: accuracyXp });
  if (ctx.firstCompletion) lines.push({ label: "New passage finished", xp: 20 });
  if (ctx.dailyBonus) {
    const subtotal = lines.reduce((sum, line) => sum + line.xp, 0);
    lines.push({ label: "Daily Challenge (double XP)", xp: subtotal });
  }
  if (ctx.firstGoodRoundToday && stats.accuracy >= 80) {
    lines.push({ label: `Daily streak: day ${ctx.streakDays}`, xp: Math.min(ctx.streakDays, 10) * 2 });
  }
  return { xp: lines.reduce((sum, line) => sum + line.xp, 0), lines };
}

/** Writing: effort is rewarded, not the AI's score. */
export function writingXp(wordCount: number, isRevision: boolean, writingsToday: number) {
  if (writingsToday >= XP_ROUNDS_PER_DAY) return { xp: 0, lines: [{ label: "Practice (daily XP limit for this passage)", xp: 0 }] };
  const lines: XpLine[] = [
    wordCount >= MIN_WRITING_WORDS
      ? { label: `Your own writing (${wordCount} words)`, xp: 25 }
      : { label: `Short writing (${wordCount} words)`, xp: 10 },
  ];
  if (isRevision) lines.push({ label: "Wrote it again after feedback", xp: 10 });
  return { xp: lines.reduce((sum, line) => sum + line.xp, 0), lines };
}

// Levels: level n needs 50 x n x (n - 1) XP in total. 2: 100, 3: 300, 4: 600, 5: 1000, 10: 4500.
export function xpForLevel(level: number) {
  return 50 * level * (level - 1);
}

export function levelFromXp(xp: number) {
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * Math.max(0, xp)) / 50)) / 2));
}

export function levelTitle(level: number) {
  if (level >= 15) return "English Master";
  if (level >= 10) return "Fluent Typist";
  if (level >= 7) return "Confident Writer";
  if (level >= 4) return "Word Builder";
  if (level >= 2) return "Explorer";
  return "Starter";
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const end = xpForLevel(level + 1);
  return { level, title: levelTitle(level), current: xp - start, needed: end - start, percent: Math.round(((xp - start) / (end - start)) * 100) };
}
