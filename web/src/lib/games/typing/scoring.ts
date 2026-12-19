import { cleanWord, targetWords } from "@/lib/games/typing/text";
import type { GameMode, TypingRoundInput, TypingStats, XpLine } from "@/lib/games/typing/types";

// Speed, accuracy and XP rules. Pure functions, so the server can check every round itself
// and the numbers the student sees are the same ones that are saved.

/** A student needs this accuracy to unlock the next exercise in the path. */
export const UNLOCK_ACCURACY = 70;
/** Rounds per exercise and mode per day that still earn XP. Stops farming one easy text. */
export const XP_ROUNDS_PER_DAY = 3;
/** Faster than this is treated as a bad request. */
const MAX_WPM = 220;

export function computeStats(target: string, input: TypingRoundInput): TypingStats | null {
  const typed = input.typed.slice(0, target.length);
  const durationMs = Math.max(1000, Math.round(input.durationMs));
  let correctChars = 0;
  const words = targetWords(target);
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
    rawWpm: Math.round(typed.length / 5 / minutes),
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
  /** First time this exercise is finished at UNLOCK_ACCURACY or more. */
  firstCompletion: boolean;
  /** The Daily Challenge, finished for the first time today. */
  dailyBonus: boolean;
  /** XP-earning rounds already played today for this exercise and mode. */
  roundsToday: number;
  /** Best speed so far (at 90%+ accuracy). */
  previousBestWpm: number;
  /** The first good round today keeps the streak going. */
  streakDays: number;
  firstGoodRoundToday: boolean;
};

export function roundXp(stats: TypingStats, ctx: RoundXpContext): { xp: number; lines: XpLine[] } {
  const finished = stats.completed || ctx.mode === "speed";
  if (!finished) return { xp: 0, lines: [{ label: "Finish the text to earn XP", xp: 0 }] };
  if (ctx.roundsToday >= XP_ROUNDS_PER_DAY) {
    return { xp: 0, lines: [{ label: `Practice round (XP is given for ${XP_ROUNDS_PER_DAY} rounds per text a day)`, xp: 0 }] };
  }

  const lines: XpLine[] = [];
  const words = stats.correctChars / 5;
  const base = 10 + Math.min(30, Math.round(words / 4));
  const multiplier = accuracyMultiplier(stats.accuracy);
  lines.push({ label: `Round finished (${Math.round(words)} words)`, xp: base });
  const accuracyXp = Math.round(base * multiplier) - base;
  if (accuracyXp !== 0) {
    lines.push({ label: `Accuracy ${stats.accuracy}% (x${multiplier})`, xp: accuracyXp });
  }
  if (ctx.firstCompletion && stats.accuracy >= UNLOCK_ACCURACY) lines.push({ label: "First time finished", xp: 20 });
  if (ctx.previousBestWpm > 0 && stats.wpm > ctx.previousBestWpm && stats.accuracy >= 90) {
    lines.push({ label: "New personal best speed", xp: 5 });
  }
  if (ctx.dailyBonus && stats.accuracy >= UNLOCK_ACCURACY) {
    const subtotal = lines.reduce((sum, line) => sum + line.xp, 0);
    lines.push({ label: "Daily Challenge (double XP)", xp: subtotal });
  }
  if (ctx.firstGoodRoundToday && stats.accuracy >= 80) {
    lines.push({ label: `Daily streak: day ${ctx.streakDays}`, xp: Math.min(ctx.streakDays, 10) * 2 });
  }
  return { xp: lines.reduce((sum, line) => sum + line.xp, 0), lines };
}

/** Sentence Completion: 3 XP per right answer, +5 when all are right. */
export function completionXp(correct: number, total: number, roundsToday: number): { xp: number; lines: XpLine[] } {
  if (roundsToday >= XP_ROUNDS_PER_DAY) return { xp: 0, lines: [{ label: "Practice round (daily XP limit for this text)", xp: 0 }] };
  const lines: XpLine[] = [{ label: `${correct} of ${total} right`, xp: correct * 3 }];
  if (total > 0 && correct === total) lines.push({ label: "All correct", xp: 5 });
  return { xp: lines.reduce((sum, line) => sum + line.xp, 0), lines };
}

/** Writing: effort is rewarded, not the AI's score. */
export function writingXp(wordCount: number, minWords: number, isRevision: boolean, writingsToday: number) {
  if (writingsToday >= XP_ROUNDS_PER_DAY) return { xp: 0, lines: [{ label: "Practice (daily XP limit for this task)", xp: 0 }] };
  const lines: XpLine[] = [
    wordCount >= minWords
      ? { label: `Writing task done (${wordCount} words)`, xp: 25 }
      : { label: `Writing started (${wordCount} of ${minWords} words)`, xp: 10 },
  ];
  if (isRevision) lines.push({ label: "Improved after feedback", xp: 10 });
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
