"use server";

import { revalidatePath } from "next/cache";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { reviewWriting, type WritingReview } from "@/lib/ai/writing-review";
import { getSession } from "@/lib/auth/session";
import { listPublishedExercises } from "@/lib/db/typing-exercises";
import { countWritings, countWritingsToday, getProgressView, recordActivity, saveWriting } from "@/lib/db/typing-progress";
import { canPlay } from "@/lib/games/access";
import { unlockedExercises } from "@/lib/games/typing/path";
import { completionXp, computeStats, roundXp, UNLOCK_ACCURACY, writingXp } from "@/lib/games/typing/scoring";
import { SPEED_SECONDS } from "@/content/typing-games";
import {
  answerMatches,
  buildMixedSegments,
  buildVocabTarget,
  countWords,
  joinSegments,
  pickDaily,
  targetWords,
} from "@/lib/games/typing/text";
import type { RoundReward, TypingStats } from "@/lib/games/typing/types";
import { completionRoundSchema, typingRoundSchema, writingSchema } from "@/lib/validations/typing";

// Server actions for the games. The browser sends what the student typed;
// the server works out speed, accuracy and XP itself, so the numbers can't be faked.

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

/** The signed-in player, the published exercises and the ones open for them. */
async function loadPlayer() {
  const session = await getSession();
  if (!session || !canPlay(session.user)) return null;
  const [published, progress] = await Promise.all([listPublishedExercises(), getProgressView(session.user.id)]);
  const open = unlockedExercises(published, progress.finished);
  const daily = pickDaily(published);
  /** An exercise the player may use: unlocked in the path, or today's Daily Challenge. */
  const find = (id: string) => open.find((item) => item.id === id) ?? (daily?.id === id ? daily : undefined);
  return { user: session.user, published, open, daily, find, finished: progress.finished };
}

function refresh() {
  revalidatePath("/dashboard/games", "layout");
  revalidatePath("/dashboard/rewards");
}

export type RoundResult = { ok: true; stats: TypingStats; reward: RoundReward } | Fail;

export async function saveTypingRound(input: unknown): Promise<RoundResult> {
  const parsed = typingRoundSchema.safeParse(input);
  if (!parsed.success) return fail("This round couldn't be saved. Please try again.");
  const data = parsed.data;
  const player = await loadPlayer();
  if (!player) return fail("Please log in with an approved account to save your progress.");

  let target = "";
  let exerciseId = data.exerciseId;
  if (data.mode === "mixed") {
    if (data.seed === undefined) return fail("This round couldn't be saved.");
    target = joinSegments(buildMixedSegments(player.open, data.seed));
    exerciseId = "mixed";
  } else {
    // The Daily Challenge is open to everyone; the other modes need the exercise to be unlocked.
    const exercise = data.mode === "daily" ? player.daily : player.open.find((item) => item.id === data.exerciseId);
    if (!exercise || exercise.id !== data.exerciseId) return fail("This exercise isn't open for you yet.");
    target = data.mode === "vocab" ? buildVocabTarget(exercise) : exercise.passage;
  }
  if (!target) return fail("This round couldn't be saved.");

  const durationMs = data.mode === "speed" ? Math.min(data.durationMs, (SPEED_SECONDS + 2) * 1000) : data.durationMs;
  const stats = computeStats(target, { ...data, durationMs });
  if (!stats) return fail("That was faster than we can count. Please try the round again.");
  const finished = stats.completed || data.mode === "speed";

  // Vocabulary Challenge: words typed completely right.
  const typedWords = data.typed.split(" ");
  const vocabWords =
    data.mode === "vocab" ? targetWords(target).filter((word, i) => typedWords[i] === word).length : 0;

  const reward = await recordActivity({
    userId: player.user.id,
    // Only Read & Type, or a Daily Challenge on an exercise already open, moves the path forward.
    unlocks: data.mode === "read-type" || (data.mode === "daily" && player.open.some((item) => item.id === exerciseId)),
    build: ({ progress, today, roundsToday, dailyDoneToday }) => {
      const xp = roundXp(stats, {
        mode: data.mode,
        firstCompletion: data.mode === "read-type" && !progress.finished.includes(exerciseId),
        dailyBonus: data.mode === "daily" && !dailyDoneToday,
        roundsToday: roundsToday(exerciseId, data.mode, "typing"),
        previousBestWpm: progress.counts.bestWpm,
        streakDays: progress.lastActiveDay === today ? progress.counts.streak : progress.counts.streak + 1,
        firstGoodRoundToday: progress.lastActiveDay !== today,
      });
      return {
        exerciseId,
        mode: data.mode,
        kind: "typing",
        completed: stats.completed,
        accuracy: stats.accuracy,
        wpm: stats.wpm,
        vocabWords,
        correct: 0,
        xp: xp.xp,
        lines: xp.lines,
        stats,
      };
    },
    updateCounts: (counts, activity) => {
      if (!finished) return;
      counts.roundsFinished++;
      if (stats.accuracy >= 100 && stats.completed) counts.perfectRounds++;
      if (stats.accuracy >= 98) counts.aceRounds++;
      counts.vocabWords += vocabWords;
      if (stats.accuracy >= 90) counts.bestWpm = Math.max(counts.bestWpm, stats.wpm);
      if (stats.completed) counts.bestAccuracy = Math.max(counts.bestAccuracy, stats.accuracy);
      if (data.mode === "daily" && activity.xp > 0 && stats.accuracy >= UNLOCK_ACCURACY) counts.dailies++;
    },
  });

  refresh();
  return { ok: true, stats, reward };
}

export type CompletionResult = { ok: true; results: boolean[]; answers: string[]; reward: RoundReward } | Fail;

export async function saveCompletionRound(input: unknown): Promise<CompletionResult> {
  const parsed = completionRoundSchema.safeParse(input);
  if (!parsed.success) return fail("Your answers couldn't be saved.");
  const player = await loadPlayer();
  if (!player) return fail("Please log in with an approved account to save your progress.");
  const exercise = player.find(parsed.data.exerciseId);
  if (!exercise || !exercise.completions.length) return fail("This exercise isn't open for you yet.");

  const results = exercise.completions.map((item, i) =>
    answerMatches(parsed.data.answers[i] ?? "", [item.answer, ...(item.alternatives ?? [])]),
  );
  const correct = results.filter(Boolean).length;

  const reward = await recordActivity({
    userId: player.user.id,
    build: ({ roundsToday }) => {
      const xp = completionXp(correct, results.length, roundsToday(exercise.id, "complete", "completion"));
      return {
        exerciseId: exercise.id,
        mode: "complete",
        kind: "completion",
        completed: true,
        accuracy: Math.round((correct / results.length) * 100),
        wpm: null,
        vocabWords: 0,
        correct,
        xp: xp.xp,
        lines: xp.lines,
      };
    },
    updateCounts: (counts) => {
      counts.completionCorrect += correct;
    },
  });

  refresh();
  return { ok: true, results, answers: exercise.completions.map((item) => item.answer), reward };
}

export type WritingResult =
  | {
      ok: true;
      review: WritingReview | null;
      reviewProblem: "not-configured" | "failed" | null;
      reward: RoundReward;
      wordCount: number;
    }
  | Fail;

/** Saves the student's own text, asks the AI for a review and gives writing XP. */
export async function submitWriting(input: unknown): Promise<WritingResult> {
  const parsed = writingSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check your text.");
  const player = await loadPlayer();
  if (!player) return fail("Please log in with an approved account to save your writing.");
  const exercise = player.find(parsed.data.exerciseId);
  if (!exercise) return fail("This exercise isn't open for you yet.");

  // AI reviews cost money: at most 6 per hour and 12 per day for each student.
  const [writingsToday, previous] = await Promise.all([
    countWritingsToday(player.user.id),
    countWritings(player.user.id, exercise.id),
  ]);
  if (writingsToday >= 12 || !checkRateLimit(`writing:${player.user.id}`, 6, 60 * 60_000)) {
    return fail("You've sent a lot of writing today. Take a break and try again later.");
  }

  const { text, explainInBangla } = parsed.data;
  const wordCount = countWords(text);
  const result = await reviewWriting(exercise, text, explainInBangla);
  const review = result.ok ? result.review : null;
  await saveWriting({ userId: player.user.id, exerciseId: exercise.id, text, wordCount, review });

  const reward = await recordActivity({
    userId: player.user.id,
    build: ({ roundsToday }) => {
      const xp = writingXp(wordCount, exercise.writingTask?.minWords ?? 50, previous > 0, roundsToday(exercise.id, "write", "writing"));
      return {
        exerciseId: exercise.id,
        mode: "write",
        kind: "writing",
        completed: true,
        accuracy: null,
        wpm: null,
        vocabWords: 0,
        correct: 0,
        xp: xp.xp,
        lines: xp.lines,
      };
    },
    updateCounts: (counts) => {
      counts.writings++;
      if (previous > 0) counts.revisions++;
    },
  });

  refresh();
  return { ok: true, review, reviewProblem: result.ok ? null : result.reason, reward, wordCount };
}
