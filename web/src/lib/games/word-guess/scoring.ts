import type { XpLine } from "@/lib/games/typing/types";
import type { WordLevel } from "@/lib/games/word-guess/types";

// XP for the steps of Word Guess, Vocabulary Match and Sentence Builder.
// It goes into the same total as the typing game, so levels, streaks and the leaderboard are shared.

export type StepKind = "word" | "match" | "sentence";

type StepRule = {
  /** Steps that give XP each day. After that, playing is just for learning. */
  perDay: number;
  many: string;
  done: string;
  /** The extra line when there was no mistake and no help. */
  clean: string;
  level: string;
};

export const STEP_RULES: Record<StepKind, StepRule> = {
  word: { perDay: 15, many: "words", done: "Learned a word", clean: "Spelled right the first time", level: "word" },
  match: { perDay: 9, many: "rounds", done: "Matched five pairs", clean: "No mistakes", level: "words" },
  sentence: { perDay: 15, many: "sentences", done: "Built a sentence", clean: "Right the first time", level: "sentence" },
};

const LEVEL_XP: Record<WordLevel, number> = { A1: 0, A2: 2, B1: 4, B2: 6, C1: 8 };

type Context = {
  kind: StepKind;
  level: WordLevel;
  clean: boolean;
  /** Steps of this kind that already gave XP today. */
  paidToday: number;
  /** Streak day count, given on the first good round of the day. */
  streakDays: number;
  firstGoodRoundToday: boolean;
};

export function stepXp(ctx: Context): { xp: number; lines: XpLine[] } {
  const rule = STEP_RULES[ctx.kind];
  const lines: XpLine[] = [];
  if (ctx.paidToday >= rule.perDay) {
    lines.push({ label: `Extra practice (XP is given for ${rule.perDay} ${rule.many} a day)`, xp: 0 });
  } else {
    lines.push({ label: rule.done, xp: 10 });
    if (ctx.clean) lines.push({ label: rule.clean, xp: 5 });
    if (LEVEL_XP[ctx.level]) lines.push({ label: `Level ${ctx.level} ${rule.level}`, xp: LEVEL_XP[ctx.level] });
  }
  if (ctx.firstGoodRoundToday) {
    lines.push({ label: `Daily streak: day ${ctx.streakDays}`, xp: Math.min(ctx.streakDays, 10) * 2 });
  }
  return { xp: lines.reduce((sum, line) => sum + line.xp, 0), lines };
}
