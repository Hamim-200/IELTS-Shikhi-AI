import "server-only";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import {
  BADGES,
  dailyMissions,
  emptyCounts,
  emptySummary,
  newBadges,
  nextStreak,
  visibleStreak,
  weeklyChallenge,
  type ActivitySummary,
  type Goal,
  type ProgressCounts,
} from "@/lib/games/typing/rewards";
import { levelFromXp, levelProgress, UNLOCK_ACCURACY } from "@/lib/games/typing/scoring";
import { dayKey, weekKey } from "@/lib/games/typing/text";
import type { GameMode, RoundReward, TypingStats, XpLine } from "@/lib/games/typing/types";
import type { WritingReview } from "@/lib/ai/writing-review";

// Student progress for the games: XP, streaks, badges, missions, activity log and writing.
// Collections: "typing_progress" (one per student), "game_activity" (one per round or bonus),
// "writing_submissions" (each writing task with its AI review).

type ProgressDoc = {
  _id: string; // the user's id
  xp: number;
  counts: ProgressCounts;
  lastActiveDay: string | null;
  badges: { id: string; at: Date }[];
  /** Exercises finished at UNLOCK_ACCURACY or more. They unlock the next one. */
  finished: string[];
  bests: Record<string, { wpm: number; accuracy: number }>;
  goalsDone: { day: string; ids: string[]; week: string; weekly: boolean };
  updatedAt: Date;
};

export type ActivityKind = "typing" | "completion" | "writing" | "bonus";

type ActivityDoc = {
  userId: string;
  exerciseId: string | null;
  mode: GameMode | null;
  kind: ActivityKind;
  completed: boolean;
  accuracy: number | null;
  wpm: number | null;
  vocabWords: number;
  correct: number;
  xp: number;
  lines: XpLine[];
  stats?: TypingStats;
  day: string;
  week: string;
  createdAt: Date;
};

type WritingDoc = {
  userId: string;
  exerciseId: string;
  text: string;
  wordCount: number;
  review: WritingReview | null;
  createdAt: Date;
};

const progressCol = () => db.collection<ProgressDoc>("typing_progress");
const activityCol = () => db.collection<ActivityDoc>("game_activity");
const writingCol = () => db.collection<WritingDoc>("writing_submissions");

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  indexes ??= Promise.all([
    activityCol().createIndex({ userId: 1, day: 1 }),
    activityCol().createIndex({ userId: 1, week: 1 }),
    activityCol().createIndex({ week: 1, userId: 1 }),
    activityCol().createIndex({ userId: 1, createdAt: -1 }),
    writingCol().createIndex({ userId: 1, exerciseId: 1, createdAt: -1 }),
  ]).catch(() => (indexes = null));
  return indexes;
}

function blankProgress(userId: string): ProgressDoc {
  return {
    _id: userId,
    xp: 0,
    counts: { ...emptyCounts, modesTried: [] },
    lastActiveDay: null,
    badges: [],
    finished: [],
    bests: {},
    goalsDone: { day: "", ids: [], week: "", weekly: false },
    updatedAt: new Date(),
  };
}

async function loadProgress(userId: string): Promise<ProgressDoc> {
  const doc = await progressCol().findOne({ _id: userId });
  if (!doc) return blankProgress(userId);
  return { ...blankProgress(userId), ...doc, counts: { ...emptyCounts, ...doc.counts } };
}

export type GoalView = { id: string; title: string; target: number; value: number; xp: number; done: boolean };

export type ProgressView = {
  xp: number;
  level: ReturnType<typeof levelProgress>;
  streak: number;
  counts: ProgressCounts;
  badges: { id: string; at: Date }[];
  finished: string[];
  bests: ProgressDoc["bests"];
  missions: GoalView[];
  weekly: GoalView;
  weekXp: number;
};

function summarize(entries: ActivityDoc[]): ActivitySummary {
  const summary: ActivitySummary = { ...emptySummary };
  const days = new Set<string>();
  for (const entry of entries) {
    if (entry.kind === "bonus") continue;
    days.add(entry.day);
    const accuracy = entry.accuracy ?? 0;
    if (entry.kind === "typing" && (entry.completed || entry.mode === "speed")) {
      if (accuracy >= 90) summary.goodRounds++;
      if (accuracy >= 95) summary.accurateRounds++;
      if (entry.mode === "speed" && accuracy >= 90) summary.speedRounds++;
      if (entry.mode === "daily" && accuracy >= UNLOCK_ACCURACY) summary.dailyDone = true;
    }
    summary.vocabWords += entry.vocabWords;
    if (entry.kind === "completion") summary.completionCorrect += entry.correct;
    if (entry.kind === "writing") summary.writings++;
  }
  summary.activeDays = days.size;
  return summary;
}

function goalView(goal: Goal, summary: ActivitySummary, doneIds: string[]): GoalView {
  const value = Math.min(goal.target, goal.progress(summary));
  return { id: goal.id, title: goal.title, target: goal.target, value, xp: goal.xp, done: doneIds.includes(goal.id) || value >= goal.target };
}

/** Everything the games hub and the Rewards page show. */
export async function getProgressView(userId: string): Promise<ProgressView> {
  await ensureIndexes();
  const today = dayKey();
  const week = weekKey();
  const [progress, weekEntries] = await Promise.all([
    loadProgress(userId),
    activityCol().find({ userId, week }).limit(1000).toArray(),
  ]);
  const todayEntries = weekEntries.filter((entry) => entry.day === today);
  const goals = progress.goalsDone;
  return {
    xp: progress.xp,
    level: levelProgress(progress.xp),
    streak: visibleStreak(progress.lastActiveDay, progress.counts.streak, today),
    counts: progress.counts,
    badges: progress.badges,
    finished: progress.finished,
    bests: progress.bests,
    missions: dailyMissions(today).map((goal) => goalView(goal, summarize(todayEntries), goals.day === today ? goals.ids : [])),
    weekly: goalView(weeklyChallenge(week), summarize(weekEntries), goals.week === week && goals.weekly ? [weeklyChallenge(week).id] : []),
    weekXp: weekEntries.reduce((sum, entry) => sum + entry.xp, 0),
  };
}

type NewActivity = Omit<ActivityDoc, "userId" | "day" | "week" | "createdAt">;

type RecordOptions = {
  userId: string;
  /** Builds the activity once the current progress is known (XP depends on it). */
  build: (ctx: { progress: ProgressDoc; today: string; roundsToday: (exerciseId: string, mode: GameMode | null, kind: ActivityKind) => number; dailyDoneToday: boolean }) => NewActivity;
  /** Updates the running totals for this activity. */
  updateCounts: (counts: ProgressCounts, activity: NewActivity, progress: ProgressDoc) => void;
  /** True when finishing this round can open the next exercise in the path. */
  unlocks?: boolean;
};

/** Saves one activity, then awards streak, missions, weekly challenge and badges. */
async function recordActivity({ userId, build, updateCounts, unlocks = false }: RecordOptions): Promise<RoundReward> {
  await ensureIndexes();
  const now = new Date();
  const today = dayKey(now);
  const week = weekKey(now);
  const [progress, weekEntries] = await Promise.all([
    loadProgress(userId),
    activityCol().find({ userId, week }).limit(1000).toArray(),
  ]);
  const todayEntries = weekEntries.filter((entry) => entry.day === today);
  const roundsToday = (exerciseId: string, mode: GameMode | null, kind: ActivityKind) =>
    todayEntries.filter((entry) => entry.exerciseId === exerciseId && entry.mode === mode && entry.kind === kind && entry.xp > 0).length;
  const dailyDoneToday = summarize(todayEntries).dailyDone;

  const activity = build({ progress, today, roundsToday, dailyDoneToday });
  const entry: ActivityDoc = { ...activity, userId, day: today, week, createdAt: now };

  // Streak: a day counts when the student finishes something with care.
  const counts: ProgressCounts = { ...progress.counts, modesTried: [...progress.counts.modesTried] };
  const countsForStreak =
    (activity.kind === "typing" && (activity.completed || activity.mode === "speed") && (activity.accuracy ?? 0) >= 80) ||
    (activity.kind === "completion" && activity.correct > 0) ||
    activity.kind === "writing";
  let lastActiveDay = progress.lastActiveDay;
  if (countsForStreak) {
    counts.streak = nextStreak(progress.lastActiveDay, visibleStreak(progress.lastActiveDay, counts.streak, today), today);
    counts.longestStreak = Math.max(counts.longestStreak, counts.streak);
    lastActiveDay = today;
  }
  if (activity.mode && !counts.modesTried.includes(activity.mode)) counts.modesTried.push(activity.mode);
  updateCounts(counts, activity, progress);

  // Missions and the weekly challenge, checked with this activity included.
  const bonusLines: XpLine[] = [];
  const goalsDone = { ...progress.goalsDone };
  if (goalsDone.day !== today) Object.assign(goalsDone, { day: today, ids: [] });
  if (goalsDone.week !== week) Object.assign(goalsDone, { week, weekly: false });
  const todaySummary = summarize([...todayEntries, entry]);
  for (const goal of dailyMissions(today)) {
    if (!goalsDone.ids.includes(goal.id) && goal.progress(todaySummary) >= goal.target) {
      goalsDone.ids = [...goalsDone.ids, goal.id];
      bonusLines.push({ label: `Mission done: ${goal.title}`, xp: goal.xp });
    }
  }
  const weekly = weeklyChallenge(week);
  if (!goalsDone.weekly && weekly.progress(summarize([...weekEntries, entry])) >= weekly.target) {
    goalsDone.weekly = true;
    bonusLines.push({ label: `Weekly challenge done: ${weekly.title}`, xp: weekly.xp });
  }

  const bonusXp = bonusLines.reduce((sum, line) => sum + line.xp, 0);
  const totalXp = progress.xp + activity.xp + bonusXp;
  const earned = newBadges(counts, progress.badges.map((badge) => badge.id));

  const finished = [...progress.finished];
  const unlockedNext =
    unlocks &&
    activity.kind === "typing" &&
    activity.exerciseId !== null &&
    activity.completed &&
    (activity.accuracy ?? 0) >= UNLOCK_ACCURACY &&
    !finished.includes(activity.exerciseId);
  if (unlockedNext && activity.exerciseId) finished.push(activity.exerciseId);

  const bests = { ...progress.bests };
  let personalBest = false;
  if (activity.kind === "typing" && activity.exerciseId && activity.completed) {
    const best = bests[activity.exerciseId];
    if ((activity.accuracy ?? 0) >= 90 && (!best || (activity.wpm ?? 0) > best.wpm)) personalBest = Boolean(best);
    bests[activity.exerciseId] = {
      wpm: Math.max(best?.wpm ?? 0, (activity.accuracy ?? 0) >= 90 ? (activity.wpm ?? 0) : 0),
      accuracy: Math.max(best?.accuracy ?? 0, activity.accuracy ?? 0),
    };
  }

  const inserts: ActivityDoc[] = [entry];
  if (bonusXp > 0) {
    inserts.push({ userId, exerciseId: null, mode: null, kind: "bonus", completed: true, accuracy: null, wpm: null, vocabWords: 0, correct: 0, xp: bonusXp, lines: bonusLines, day: today, week, createdAt: now });
  }
  await activityCol().insertMany(inserts);
  await progressCol().updateOne(
    { _id: userId },
    {
      $set: {
        xp: totalXp,
        counts: { ...counts, exercisesFinished: finished.length },
        lastActiveDay,
        finished,
        bests,
        goalsDone,
        updatedAt: now,
      },
      $push: { badges: { $each: earned.map((id) => ({ id, at: now })) } },
    },
    { upsert: true },
  );

  return {
    xp: activity.xp + bonusXp,
    lines: [...activity.lines, ...bonusLines],
    newBadges: earned,
    level: levelFromXp(totalXp),
    leveledUp: levelFromXp(totalXp) > levelFromXp(progress.xp),
    unlockedNext,
    personalBest,
  };
}

export { recordActivity };
export type { ProgressDoc };

/** The last writing for an exercise, to know if a new one is a rewrite. */
export async function countWritings(userId: string, exerciseId: string) {
  return writingCol().countDocuments({ userId, exerciseId });
}

export async function countWritingsToday(userId: string) {
  return activityCol().countDocuments({ userId, day: dayKey(), kind: "writing" });
}

export async function saveWriting(doc: Omit<WritingDoc, "createdAt">) {
  await ensureIndexes();
  const result = await writingCol().insertOne({ ...doc, createdAt: new Date() });
  return result.insertedId.toHexString();
}

export async function latestWriting(userId: string, exerciseId: string) {
  const doc = await writingCol().find({ userId, exerciseId }).sort({ createdAt: -1 }).limit(1).next();
  return doc ? { text: doc.text, review: doc.review, wordCount: doc.wordCount, createdAt: doc.createdAt } : null;
}

export type RecentRound = { exerciseId: string | null; mode: GameMode | null; kind: ActivityKind; wpm: number | null; accuracy: number | null; xp: number; createdAt: Date };

export async function recentActivity(userId: string, limit = 8): Promise<RecentRound[]> {
  const docs = await activityCol()
    .find({ userId, kind: { $ne: "bonus" } })
    .project<RecentRound>({ _id: 0, exerciseId: 1, mode: 1, kind: 1, wpm: 1, accuracy: 1, xp: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
  return docs;
}

export type LeaderRow = { rank: number; userId: string; name: string; image: string | null; xp: number };

/** This week's top students by XP. XP already rewards accuracy, so careless speed doesn't win. Shows first names only. */
export async function weeklyLeaderboard(limit = 10): Promise<LeaderRow[]> {
  await ensureIndexes();
  const rows = await activityCol()
    .aggregate<{ _id: string; xp: number }>([
      { $match: { week: weekKey() } },
      { $group: { _id: "$userId", xp: { $sum: "$xp" } } },
      { $match: { xp: { $gt: 0 } } },
      { $sort: { xp: -1 } },
      { $limit: limit * 2 },
    ])
    .toArray();
  const ids = rows.map((row) => row._id).filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
  const users = await db
    .collection("user")
    .find({ _id: { $in: ids }, role: "student" }, { projection: { name: 1, image: 1 } })
    .toArray();
  const byId = new Map(users.map((user) => [user._id.toHexString(), user]));
  return rows
    .filter((row) => byId.has(row._id))
    .slice(0, limit)
    .map((row, index) => {
      const user = byId.get(row._id)!;
      return { rank: index + 1, userId: row._id, name: String(user.name ?? "Student").split(" ")[0], image: (user.image as string | null) ?? null, xp: row.xp };
    });
}

export { BADGES };
