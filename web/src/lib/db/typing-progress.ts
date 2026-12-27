import "server-only";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import {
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
import { levelFromXp, levelProgress } from "@/lib/games/typing/scoring";
import { dayKey, weekKey } from "@/lib/games/typing/text";
import type { GameMode, RoundReward, TypingStats, XpLine } from "@/lib/games/typing/types";
import type { WritingReview } from "@/lib/ai/writing-review";
import { stepXp, type StepKind } from "@/lib/games/word-guess/scoring";
import type { WordLevel } from "@/lib/games/word-guess/types";

// Student progress for lessons and the games: XP, streaks, badges, missions, results and writing.
// Collections: "typing_progress" (one per student), "game_activity" (one per round or bonus),
// "writing_submissions" (each writing with its AI review).

type ProgressDoc = {
  _id: string; // the user's id
  xp: number;
  counts: ProgressCounts;
  lastActiveDay: string | null;
  badges: { id: string; at: Date }[];
  /** Passages finished in Read & Type. Finishing one opens the next. */
  finished: string[];
  goalsDone: { day: string; ids: string[]; week: string; weekly: boolean };
  updatedAt: Date;
};

export type ActivityKind = "typing" | "writing" | "lesson" | "speaking" | StepKind | "bonus";

type ActivityDoc = {
  userId: string;
  exerciseId: string | null;
  exerciseTitle: string | null;
  mode: GameMode | null;
  kind: ActivityKind;
  completed: boolean;
  accuracy: number | null;
  wpm: number | null;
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
    goalsDone: { day: "", ids: [], week: "", weekly: false },
    updatedAt: new Date(),
  };
}

async function loadProgress(userId: string): Promise<ProgressDoc> {
  const doc = await progressCol().findOne({ _id: userId });
  if (!doc) return blankProgress(userId);
  // Old records (first version) may miss some totals; fill them with 0.
  const counts = { ...emptyCounts, ...doc.counts } as ProgressCounts;
  counts.modesTried = (counts.modesTried ?? []).filter((mode) => ["read-type", "daily", "write"].includes(mode));
  return { ...blankProgress(userId), ...doc, counts };
}

export type GoalView = { id: string; title: string; target: number; value: number; xp: number; done: boolean };

export type ProgressView = {
  xp: number;
  level: ReturnType<typeof levelProgress>;
  streak: number;
  counts: ProgressCounts;
  badges: { id: string; at: Date }[];
  finished: string[];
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
    if (entry.kind === "typing" && entry.completed) {
      if (accuracy >= 90) summary.goodRounds++;
      if (accuracy >= 95) summary.accurateRounds++;
      if (entry.mode === "daily") summary.dailyRounds++;
    }
    if (entry.kind === "writing") summary.writings++;
    if (entry.kind === "word" && entry.completed) summary.wordsSolved++;
    if (entry.kind === "match") summary.matchRounds++;
    if (entry.kind === "sentence") summary.sentences++;
  }
  summary.activeDays = days.size;
  return summary;
}

function goalView(goal: Goal, summary: ActivitySummary, doneIds: string[]): GoalView {
  const value = Math.min(goal.target, goal.progress(summary));
  return { id: goal.id, title: goal.title, target: goal.target, value, xp: goal.xp, done: doneIds.includes(goal.id) || value >= goal.target };
}

/** Everything the game page, the dashboard and the Rewards page show. */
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
  const weekly = weeklyChallenge(week);
  return {
    xp: progress.xp,
    level: levelProgress(progress.xp),
    streak: visibleStreak(progress.lastActiveDay, progress.counts.streak, today),
    counts: progress.counts,
    badges: progress.badges,
    finished: progress.finished,
    missions: dailyMissions(today).map((goal) => goalView(goal, summarize(todayEntries), goals.day === today ? goals.ids : [])),
    weekly: goalView(weekly, summarize(weekEntries), goals.week === week && goals.weekly ? [weekly.id] : []),
    weekXp: weekEntries.reduce((sum, entry) => sum + entry.xp, 0),
  };
}

type NewActivity = Omit<ActivityDoc, "userId" | "day" | "week" | "createdAt">;

export type BuildContext = {
  progress: ProgressDoc;
  today: string;
  /** XP-earning rounds today for this passage, mode and kind. */
  roundsToday: (exerciseId: string, mode: GameMode, kind: ActivityKind) => number;
  dailyDoneToday: boolean;
  /** Activities of this kind that gave XP today. */
  paidToday: (kind: ActivityKind) => number;
};

type RecordOptions = {
  userId: string;
  /** Builds the activity once the current progress is known (XP depends on it). */
  build: (ctx: BuildContext) => NewActivity;
  /** Updates the running totals for this activity. */
  updateCounts: (counts: ProgressCounts, activity: NewActivity, progress: ProgressDoc) => void;
};

/** Saves one round or writing, then awards streak, missions, weekly challenge and badges. */
export async function recordActivity({ userId, build, updateCounts }: RecordOptions): Promise<RoundReward> {
  await ensureIndexes();
  const now = new Date();
  const today = dayKey(now);
  const week = weekKey(now);
  const [progress, weekEntries] = await Promise.all([
    loadProgress(userId),
    activityCol().find({ userId, week }).limit(1000).toArray(),
  ]);
  const todayEntries = weekEntries.filter((entry) => entry.day === today);
  const roundsToday = (exerciseId: string, mode: GameMode, kind: ActivityKind) =>
    todayEntries.filter((entry) => entry.exerciseId === exerciseId && entry.mode === mode && entry.kind === kind && entry.xp > 0).length;
  const dailyDoneToday = summarize(todayEntries).dailyRounds > 0;

  const paidToday = (kind: ActivityKind) => todayEntries.filter((entry) => entry.kind === kind && entry.xp > 0).length;

  const activity = build({ progress, today, roundsToday, dailyDoneToday, paidToday });
  const entry: ActivityDoc = { ...activity, userId, day: today, week, createdAt: now };

  // Streak: a day counts when the student finishes a lesson, speaks with the AI, finishes a passage at 80%+, finishes a step of a word or sentence game, or writes something.
  const counts: ProgressCounts = { ...progress.counts, modesTried: [...progress.counts.modesTried] };
  const countsForStreak =
    (activity.kind === "typing" && activity.completed && (activity.accuracy ?? 0) >= 80) ||
    ["writing", "lesson", "speaking", "word", "match", "sentence"].includes(activity.kind);
  let lastActiveDay = progress.lastActiveDay;
  if (countsForStreak) {
    counts.streak = nextStreak(progress.lastActiveDay, visibleStreak(progress.lastActiveDay, counts.streak, today), today);
    counts.longestStreak = Math.max(counts.longestStreak, counts.streak);
    lastActiveDay = today;
  }
  if (activity.mode && !counts.modesTried.includes(activity.mode)) counts.modesTried.push(activity.mode);

  // Read & Type: finishing a passage opens the next one.
  const finished = [...progress.finished];
  if (activity.kind === "typing" && activity.mode === "read-type" && activity.completed && activity.exerciseId && !finished.includes(activity.exerciseId)) {
    finished.push(activity.exerciseId);
  }
  updateCounts(counts, activity, progress);
  counts.passagesFinished = finished.length;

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

  const inserts: ActivityDoc[] = [entry];
  if (bonusXp > 0) {
    inserts.push({ userId, exerciseId: null, exerciseTitle: null, mode: null, kind: "bonus", completed: true, accuracy: null, wpm: null, xp: bonusXp, lines: bonusLines, day: today, week, createdAt: now });
  }
  await activityCol().insertMany(inserts);
  await progressCol().updateOne(
    { _id: userId },
    {
      $set: { xp: totalXp, counts, lastActiveDay, finished, goalsDone, updatedAt: now },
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
    streak: visibleStreak(lastActiveDay, counts.streak, today),
  };
}

/** XP for a finished lesson. The first time counts most; reviewing gives a little, once a day per lesson. */
export async function recordLesson(userId: string, lesson: { id: string; title: string }, quiz: { correct: number; total: number }, first: boolean) {
  await ensureIndexes();
  const again = !first && (await activityCol().countDocuments({ userId, kind: "lesson", exerciseId: lesson.id, day: dayKey() })) > 0;
  const lines: XpLine[] = first ? [{ label: "New lesson", xp: 30 }] : again ? [{ label: "Reviewed again today", xp: 0 }] : [{ label: "Lesson review", xp: 10 }];
  if (first && quiz.correct) lines.push({ label: `${quiz.correct} right ${quiz.correct === 1 ? "answer" : "answers"}`, xp: quiz.correct * 5 });
  return recordActivity({
    userId,
    build: () => ({ exerciseId: lesson.id, exerciseTitle: lesson.title, mode: null, kind: "lesson", completed: true, accuracy: null, wpm: null, xp: lines.reduce((sum, line) => sum + line.xp, 0), lines }),
    updateCounts: () => {},
  });
}

/** XP for a talk or speaking test. Full XP once a day for each topic or test, so repeating it only keeps the streak. */
export async function recordSpeaking(userId: string, item: { id: string; title: string }, line: XpLine) {
  await ensureIndexes();
  const again = (await activityCol().countDocuments({ userId, kind: "speaking", exerciseId: item.id, day: dayKey() })) > 0;
  const lines: XpLine[] = [again ? { label: "Practised again today", xp: 0 } : line];
  return recordActivity({
    userId,
    build: () => ({ exerciseId: item.id, exerciseTitle: item.title, mode: null, kind: "speaking", completed: true, accuracy: null, wpm: null, xp: lines[0].xp, lines }),
    updateCounts: () => {},
  });
}

type GameStep = {
  kind: StepKind;
  item: { id: string; title: string };
  level: WordLevel;
  /** Done without a mistake or help. */
  clean: boolean;
  updateCounts: (counts: ProgressCounts) => void;
};

/** XP for one step of a word or sentence game: a learned word, a matched round or a built sentence. */
export async function recordStep(userId: string, { kind, item, level, clean, updateCounts }: GameStep) {
  return recordActivity({
    userId,
    build: ({ progress, today, paidToday }) => {
      const { xp, lines } = stepXp({
        kind,
        level,
        clean,
        paidToday: paidToday(kind),
        streakDays: nextStreak(progress.lastActiveDay, progress.counts.streak, today),
        firstGoodRoundToday: progress.lastActiveDay !== today,
      });
      return { exerciseId: item.id, exerciseTitle: item.title, mode: null, kind, completed: true, accuracy: null, wpm: null, xp, lines };
    },
    updateCounts,
  });
}

/** How many times the student wrote about this passage before (a new one is a rewrite). */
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

export type RecentRound = {
  exerciseId: string | null;
  exerciseTitle: string | null;
  mode: string | null;
  kind: string;
  wpm: number | null;
  accuracy: number | null;
  completed: boolean;
  xp: number;
  createdAt: Date;
};

/** The latest rounds and writings (newest first). With `mode`, only that game mode. */
export async function recentActivity(userId: string, limit = 10, mode?: GameMode): Promise<RecentRound[]> {
  await ensureIndexes();
  const filter: Record<string, unknown> = { userId, kind: { $in: ["typing", "writing"] } };
  if (mode) filter.mode = mode;
  return activityCol()
    .find(filter)
    .project<RecentRound>({ _id: 0, exerciseId: 1, exerciseTitle: 1, mode: 1, kind: 1, wpm: 1, accuracy: 1, completed: 1, xp: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

export type LeaderRow = { rank: number; userId: string; name: string; image: string | null; xp: number };

/** This week's top students by XP. XP already rewards accuracy, so careless speed doesn't win. First names only. */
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
