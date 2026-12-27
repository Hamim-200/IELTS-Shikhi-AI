import type { XpLine } from "@/lib/games/typing/types";
import type { WordLevel } from "@/lib/games/word-guess/types";

// XP for Word Guess. It goes into the same total as the typing game, so levels, streaks and the leaderboard are shared.

/** Words that give XP each day. After that, playing is just for learning. */
export const XP_WORDS_PER_DAY = 15;

const LEVEL_XP: Record<WordLevel, number> = { A1: 0, A2: 2, B1: 4, B2: 6, C1: 8 };

type Context = {
  level: WordLevel;
  /** Written right without a mistake or a look at the word. */
  firstTime: boolean;
  /** Words that already gave XP today. */
  wordsToday: number;
  /** Streak day count, given on the first good round of the day. */
  streakDays: number;
  firstGoodRoundToday: boolean;
};

export function wordXp(ctx: Context): { xp: number; lines: XpLine[] } {
  const lines: XpLine[] = [];
  if (ctx.wordsToday >= XP_WORDS_PER_DAY) {
    lines.push({ label: `Extra practice (XP is given for ${XP_WORDS_PER_DAY} words a day)`, xp: 0 });
  } else {
    lines.push({ label: "Learned a word", xp: 10 });
    if (ctx.firstTime) lines.push({ label: "Spelled right the first time", xp: 5 });
    if (LEVEL_XP[ctx.level]) lines.push({ label: `Level ${ctx.level} word`, xp: LEVEL_XP[ctx.level] });
  }
  if (ctx.firstGoodRoundToday) {
    lines.push({ label: `Daily streak: day ${ctx.streakDays}`, xp: Math.min(ctx.streakDays, 10) * 2 });
  }
  return { xp: lines.reduce((sum, line) => sum + line.xp, 0), lines };
}
