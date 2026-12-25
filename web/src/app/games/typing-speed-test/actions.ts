"use server";

import { checkRateLimit } from "@/lib/ai/rate-limit";
import { reviewWriting, type WritingReview } from "@/lib/ai/writing-review";
import { getSession } from "@/lib/auth/session";
import { listPassages } from "@/lib/db/typing-exercises";
import { countWritings, countWritingsToday, getProgressView, recordActivity, saveWriting } from "@/lib/db/typing-progress";
import { canPlay } from "@/lib/games/access";
import { buildPath } from "@/lib/games/typing/path";
import { computeStats, roundXp, writingXp } from "@/lib/games/typing/scoring";
import { countWords } from "@/lib/games/typing/text";
import type { RoundReward, TypingStats } from "@/lib/games/typing/types";
import { typingRoundSchema, writingSchema } from "@/lib/validations/typing";

// Server actions for the typing game. The browser sends what the student typed;
// the server works out speed, accuracy and XP itself, so the numbers can't be faked.
// No revalidatePath here: all game and dashboard pages read fresh data on every visit,
// and refreshing the page in the middle of a round would hide the results.

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

async function loadPlayer() {
  const session = await getSession();
  if (!session || !canPlay(session.user)) return null;
  const [passages, progress] = await Promise.all([listPassages(), getProgressView(session.user.id)]);
  return { user: session.user, passages, progress };
}

export type RoundResult = { ok: true; stats: TypingStats; reward: RoundReward } | Fail;

/** Read & Type and the Daily Challenge. */
export async function saveTypingRound(input: unknown): Promise<RoundResult> {
  const parsed = typingRoundSchema.safeParse(input);
  if (!parsed.success) return fail("This round couldn't be saved. Please try again.");
  const data = parsed.data;
  const player = await loadPlayer();
  if (!player) return fail("Please log in with an approved account to save your results.");

  const exercise = player.passages.find((item) => item.id === data.exerciseId);
  if (!exercise) return fail("This passage isn't available any more.");
  // Read & Type opens passages one by one. Teachers and the admin may try any passage.
  if (data.mode === "read-type" && player.user.role === "student") {
    const state = buildPath(player.passages, player.progress.finished).find((item) => item.exercise.id === exercise.id)?.state;
    if (state === "locked") return fail("Finish the passage before this one first.");
  }

  const stats = computeStats(exercise.passage, data);
  if (!stats) return fail("That was faster than we can count. Please try the round again.");

  const reward = await recordActivity({
    userId: player.user.id,
    build: ({ progress, today, roundsToday, dailyDoneToday }) => {
      const xp = roundXp(stats, {
        mode: data.mode,
        firstCompletion: data.mode === "read-type" && !progress.finished.includes(exercise.id),
        dailyBonus: data.mode === "daily" && !dailyDoneToday,
        roundsToday: roundsToday(exercise.id, data.mode, "typing"),
        streakDays: progress.lastActiveDay === today ? progress.counts.streak : progress.counts.streak + 1,
        firstGoodRoundToday: progress.lastActiveDay !== today,
      });
      return {
        exerciseId: exercise.id,
        exerciseTitle: exercise.title,
        mode: data.mode,
        kind: "typing",
        completed: stats.completed,
        accuracy: stats.accuracy,
        wpm: stats.wpm,
        xp: xp.xp,
        lines: xp.lines,
        stats,
      };
    },
    updateCounts: (counts) => {
      if (!stats.completed) return;
      counts.roundsFinished++;
      if (stats.accuracy >= 100) counts.perfectRounds++;
      if (stats.accuracy >= 98) counts.aceRounds++;
      if (stats.accuracy >= 90) counts.bestWpm = Math.max(counts.bestWpm, stats.wpm);
      counts.bestAccuracy = Math.max(counts.bestAccuracy, stats.accuracy);
      if (data.mode === "daily") counts.dailies++;
    },
  });

  return { ok: true, stats, reward };
}

export type WritingResult =
  | { ok: true; review: WritingReview | null; reviewProblem: "not-configured" | "failed" | null; reward: RoundReward; wordCount: number }
  | Fail;

/** Write Your Own: saves the text, asks the AI for a review and gives writing XP. */
export async function submitWriting(input: unknown): Promise<WritingResult> {
  const parsed = writingSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check your text.");
  const player = await loadPlayer();
  if (!player) return fail("Please log in with an approved account to save your writing.");
  const exercise = player.passages.find((item) => item.id === parsed.data.exerciseId);
  if (!exercise) return fail("This passage isn't available any more.");

  // AI reviews cost money: at most 6 per hour and 12 per day for each student.
  const [writingsToday, previous] = await Promise.all([
    countWritingsToday(player.user.id),
    countWritings(player.user.id, exercise.id),
  ]);
  if (writingsToday >= 12 || !(await checkRateLimit(`writing:${player.user.id}`, 6, 60 * 60_000))) {
    return fail("You've sent a lot of writing today. Take a break and try again later.");
  }

  const { text } = parsed.data;
  const wordCount = countWords(text);
  const result = await reviewWriting(exercise, text);
  const review = result.ok ? result.review : null;
  await saveWriting({ userId: player.user.id, exerciseId: exercise.id, text, wordCount, review });

  const reward = await recordActivity({
    userId: player.user.id,
    build: ({ roundsToday }) => {
      const xp = writingXp(wordCount, previous > 0, roundsToday(exercise.id, "write", "writing"));
      return {
        exerciseId: exercise.id,
        exerciseTitle: exercise.title,
        mode: "write",
        kind: "writing",
        completed: true,
        accuracy: null,
        wpm: null,
        xp: xp.xp,
        lines: xp.lines,
      };
    },
    updateCounts: (counts) => {
      counts.writings++;
      if (previous > 0) counts.revisions++;
    },
  });

  return { ok: true, review, reviewProblem: result.ok ? null : result.reason, reward, wordCount };
}
