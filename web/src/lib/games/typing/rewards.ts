import { daySeed, previousDay, seededRandom } from "@/lib/games/typing/text";
import type { GameMode } from "@/lib/games/typing/types";

// Badges, daily missions, weekly challenges and streaks. Pure rules; the database code
// in lib/db/typing-progress.ts decides when to call them.

/** Running totals kept on each student's progress record. */
export type ProgressCounts = {
  roundsFinished: number;
  exercisesFinished: number;
  perfectRounds: number;
  aceRounds: number;
  vocabWords: number;
  completionCorrect: number;
  writings: number;
  revisions: number;
  dailies: number;
  modesTried: GameMode[];
  bestWpm: number;
  bestAccuracy: number;
  streak: number;
  longestStreak: number;
};

export const emptyCounts: ProgressCounts = {
  roundsFinished: 0,
  exercisesFinished: 0,
  perfectRounds: 0,
  aceRounds: 0,
  vocabWords: 0,
  completionCorrect: 0,
  writings: 0,
  revisions: 0,
  dailies: 0,
  modesTried: [],
  bestWpm: 0,
  bestAccuracy: 0,
  streak: 0,
  longestStreak: 0,
};

export type BadgeIcon = "footprints" | "target" | "crosshair" | "book" | "flame" | "calendar" | "pen" | "refresh" | "gauge" | "compass" | "sun" | "puzzle";

export type Badge = {
  id: string;
  title: string;
  description: string;
  icon: BadgeIcon;
  earned: (c: ProgressCounts) => boolean;
};

// Most badges reward accuracy, steady practice and writing, not only speed.
export const BADGES: Badge[] = [
  { id: "first-steps", title: "First Steps", description: "Finish your first exercise.", icon: "footprints", earned: (c) => c.exercisesFinished >= 1 },
  { id: "sharp-eye", title: "Sharp Eye", description: "Finish a round with 100% accuracy.", icon: "target", earned: (c) => c.perfectRounds >= 1 },
  { id: "accuracy-ace", title: "Accuracy Ace", description: "Finish 5 rounds with 98% accuracy or more.", icon: "crosshair", earned: (c) => c.aceRounds >= 5 },
  { id: "word-collector", title: "Word Collector", description: "Type 50 words in Vocabulary Challenge.", icon: "book", earned: (c) => c.vocabWords >= 50 },
  { id: "sentence-solver", title: "Sentence Solver", description: "Complete 25 sentences correctly.", icon: "puzzle", earned: (c) => c.completionCorrect >= 25 },
  { id: "steady-learner", title: "Steady Learner", description: "Practise 3 days in a row.", icon: "flame", earned: (c) => c.longestStreak >= 3 },
  { id: "week-warrior", title: "Week Warrior", description: "Practise 7 days in a row.", icon: "calendar", earned: (c) => c.longestStreak >= 7 },
  { id: "first-draft", title: "First Draft", description: "Submit your first writing task.", icon: "pen", earned: (c) => c.writings >= 1 },
  { id: "reviser", title: "Reviser", description: "Rewrite a task after reading the AI review.", icon: "refresh", earned: (c) => c.revisions >= 1 },
  { id: "speed-climber", title: "Speed Climber", description: "Reach 40 WPM with 90% accuracy or more.", icon: "gauge", earned: (c) => c.bestWpm >= 40 },
  { id: "explorer", title: "Explorer", description: "Try 5 different game modes.", icon: "compass", earned: (c) => c.modesTried.length >= 5 },
  { id: "daily-hero", title: "Daily Hero", description: "Finish 5 Daily Challenges.", icon: "sun", earned: (c) => c.dailies >= 5 },
];

export function badgeById(id: string) {
  return BADGES.find((badge) => badge.id === id);
}

/** Badges earned now that weren't earned before. */
export function newBadges(counts: ProgressCounts, alreadyEarned: string[]) {
  const have = new Set(alreadyEarned);
  return BADGES.filter((badge) => !have.has(badge.id) && badge.earned(counts)).map((badge) => badge.id);
}

/** What a student did in one day or one week. Built from the activity log. */
export type ActivitySummary = {
  goodRounds: number; // finished typing rounds at 90%+
  accurateRounds: number; // at 95%+
  speedRounds: number; // speed challenge at 90%+
  vocabWords: number;
  completionCorrect: number;
  writings: number;
  dailyDone: boolean;
  activeDays: number;
};

export const emptySummary: ActivitySummary = {
  goodRounds: 0,
  accurateRounds: 0,
  speedRounds: 0,
  vocabWords: 0,
  completionCorrect: 0,
  writings: 0,
  dailyDone: false,
  activeDays: 0,
};

export type Goal = {
  id: string;
  title: string;
  target: number;
  xp: number;
  progress: (s: ActivitySummary) => number;
};

export const MISSION_XP = 15;
export const WEEKLY_XP = 100;

// One mission always asks for accuracy. The other two change every day.
const accuracyMission: Goal = { id: "accurate-round", title: "Finish a round with 95%+ accuracy", target: 1, xp: MISSION_XP, progress: (s) => s.accurateRounds };
const missionPool: Goal[] = [
  { id: "two-rounds", title: "Finish 2 typing rounds at 90%+ accuracy", target: 2, xp: MISSION_XP, progress: (s) => s.goodRounds },
  { id: "vocab-10", title: "Type 10 words in Vocabulary Challenge", target: 10, xp: MISSION_XP, progress: (s) => s.vocabWords },
  { id: "complete-5", title: "Get 5 sentences right in Sentence Completion", target: 5, xp: MISSION_XP, progress: (s) => s.completionCorrect },
  { id: "write-1", title: "Submit a writing task for AI review", target: 1, xp: MISSION_XP, progress: (s) => s.writings },
  { id: "daily", title: "Finish today's Daily Challenge", target: 1, xp: MISSION_XP, progress: (s) => (s.dailyDone ? 1 : 0) },
  { id: "speed-run", title: "Do a Speed Challenge at 90%+ accuracy", target: 1, xp: MISSION_XP, progress: (s) => s.speedRounds },
];

/** Today's 3 missions. Everyone gets the same ones on the same day. */
export function dailyMissions(key: string): Goal[] {
  const random = seededRandom(daySeed(key));
  const pool = [...missionPool];
  const picked: Goal[] = [accuracyMission];
  while (picked.length < 3 && pool.length) picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  return picked;
}

const weeklyPool: Goal[] = [
  { id: "week-rounds", title: "Finish 8 typing rounds at 90%+ accuracy", target: 8, xp: WEEKLY_XP, progress: (s) => s.goodRounds },
  { id: "week-writing", title: "Submit 3 writing tasks", target: 3, xp: WEEKLY_XP, progress: (s) => s.writings },
  { id: "week-days", title: "Practise on 4 different days", target: 4, xp: WEEKLY_XP, progress: (s) => s.activeDays },
  { id: "week-vocab", title: "Type 40 words in Vocabulary Challenge", target: 40, xp: WEEKLY_XP, progress: (s) => s.vocabWords },
];

/** This week's challenge (one per week). */
export function weeklyChallenge(week: string): Goal {
  return weeklyPool[daySeed(week) % weeklyPool.length];
}

/** New streak after practising on `today`. */
export function nextStreak(lastDay: string | null, current: number, today: string) {
  if (lastDay === today) return current;
  if (lastDay && lastDay === previousDay(today)) return current + 1;
  return 1;
}

/** The streak to show: it drops to 0 if the student missed yesterday. */
export function visibleStreak(lastDay: string | null, current: number, today: string) {
  if (!lastDay) return 0;
  return lastDay === today || lastDay === previousDay(today) ? current : 0;
}
