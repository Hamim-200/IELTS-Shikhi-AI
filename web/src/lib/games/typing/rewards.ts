import { hashString, previousDay, seededRandom } from "@/lib/games/typing/text";
import type { GameMode } from "@/lib/games/typing/types";

// Badges, daily missions, weekly challenges and streaks. Pure rules; lib/db/typing-progress.ts uses them.

/** Running totals kept on each student's progress record. */
export type ProgressCounts = {
  roundsFinished: number;
  passagesFinished: number;
  perfectRounds: number;
  aceRounds: number;
  writings: number;
  revisions: number;
  dailies: number;
  modesTried: GameMode[];
  /** Word Guess: learned words (saved as "wordsSolved" since the first version), and those spelled right the first time. */
  wordsSolved: number;
  spelledFirst: number;
  /** Vocabulary Match: matched rounds, and quilt patches (finished sets). */
  matchRounds: number;
  patches: number;
  /** Sentence Builder: built sentences, and those right the first time. */
  sentencesBuilt: number;
  builtFirst: number;
  bestWpm: number;
  bestAccuracy: number;
  streak: number;
  longestStreak: number;
};

export const emptyCounts: ProgressCounts = {
  roundsFinished: 0,
  passagesFinished: 0,
  perfectRounds: 0,
  aceRounds: 0,
  writings: 0,
  revisions: 0,
  dailies: 0,
  modesTried: [],
  wordsSolved: 0,
  spelledFirst: 0,
  matchRounds: 0,
  patches: 0,
  sentencesBuilt: 0,
  builtFirst: 0,
  bestWpm: 0,
  bestAccuracy: 0,
  streak: 0,
  longestStreak: 0,
};

export type BadgeIcon = "footprints" | "target" | "crosshair" | "book" | "flame" | "calendar" | "pen" | "refresh" | "gauge" | "compass" | "sun" | "puzzle" | "library" | "scissors" | "spool" | "brick" | "crane";

export type Badge = {
  id: string;
  title: string;
  description: string;
  icon: BadgeIcon;
  earned: (c: ProgressCounts) => boolean;
};

// Most badges reward accuracy, steady practice and writing, not only speed.
export const BADGES: Badge[] = [
  { id: "first-steps", title: "First Steps", description: "Finish your first passage.", icon: "footprints", earned: (c) => c.passagesFinished >= 1 },
  { id: "bookworm", title: "Bookworm", description: "Finish 5 passages in Read & Type.", icon: "book", earned: (c) => c.passagesFinished >= 5 },
  { id: "sharp-eye", title: "Sharp Eye", description: "Type a passage with 100% accuracy.", icon: "target", earned: (c) => c.perfectRounds >= 1 },
  { id: "accuracy-ace", title: "Accuracy Ace", description: "Type 5 passages with 98% accuracy or more.", icon: "crosshair", earned: (c) => c.aceRounds >= 5 },
  { id: "steady-learner", title: "Steady Learner", description: "Practise 3 days in a row.", icon: "flame", earned: (c) => c.longestStreak >= 3 },
  { id: "week-warrior", title: "Week Warrior", description: "Practise 7 days in a row.", icon: "calendar", earned: (c) => c.longestStreak >= 7 },
  { id: "first-draft", title: "First Draft", description: "Write your own version for the first time.", icon: "pen", earned: (c) => c.writings >= 1 },
  { id: "reviser", title: "Reviser", description: "Write again after reading the AI feedback.", icon: "refresh", earned: (c) => c.revisions >= 1 },
  { id: "speed-climber", title: "Speed Climber", description: "Reach 40 WPM with 90% accuracy or more.", icon: "gauge", earned: (c) => c.bestWpm >= 40 },
  { id: "explorer", title: "Explorer", description: "Try all 3 game modes.", icon: "compass", earned: (c) => c.modesTried.length >= 3 },
  { id: "daily-hero", title: "Daily Hero", description: "Finish 5 Daily Challenges.", icon: "sun", earned: (c) => c.dailies >= 5 },
  { id: "word-finder", title: "Word Finder", description: "Learn your first word in Word Guess.", icon: "puzzle", earned: (c) => c.wordsSolved >= 1 },
  { id: "word-collector", title: "Word Collector", description: "Learn 25 words in Word Guess.", icon: "library", earned: (c) => c.wordsSolved >= 25 },
  { id: "spelling-star", title: "Spelling Star", description: "Spell 20 new words right the first time.", icon: "pen", earned: (c) => c.spelledFirst >= 20 },
  { id: "first-patch", title: "First Patch", description: "Sew your first quilt patch in Vocabulary Match.", icon: "scissors", earned: (c) => c.patches >= 1 },
  { id: "quilt-maker", title: "Quilt Maker", description: "Finish a quilt of 12 patches in Vocabulary Match.", icon: "spool", earned: (c) => c.patches >= 12 },
  { id: "first-brick", title: "First Brick", description: "Build your first sentence in Sentence Builder.", icon: "brick", earned: (c) => c.sentencesBuilt >= 1 },
  { id: "master-builder", title: "Master Builder", description: "Build 25 sentences right the first time.", icon: "crane", earned: (c) => c.builtFirst >= 25 },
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
  goodRounds: number; // finished at 90%+
  accurateRounds: number; // finished at 95%+
  dailyRounds: number;
  writings: number;
  wordsSolved: number;
  matchRounds: number;
  sentences: number;
  activeDays: number;
};

export const emptySummary: ActivitySummary = { goodRounds: 0, accurateRounds: 0, dailyRounds: 0, writings: 0, wordsSolved: 0, matchRounds: 0, sentences: 0, activeDays: 0 };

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
const accuracyMission: Goal = { id: "accurate-round", title: "Type a passage with 95%+ accuracy", target: 1, xp: MISSION_XP, progress: (s) => s.accurateRounds };
const missionPool: Goal[] = [
  { id: "two-rounds", title: "Type 2 passages at 90%+ accuracy", target: 2, xp: MISSION_XP, progress: (s) => s.goodRounds },
  { id: "daily", title: "Finish a Daily Challenge", target: 1, xp: MISSION_XP, progress: (s) => s.dailyRounds },
  { id: "write-1", title: "Write your own version once", target: 1, xp: MISSION_XP, progress: (s) => s.writings },
  { id: "three-words", title: "Learn 3 words in Word Guess", target: 3, xp: MISSION_XP, progress: (s) => s.wordsSolved },
  { id: "one-patch", title: "Match 3 rounds in Vocabulary Match", target: 3, xp: MISSION_XP, progress: (s) => s.matchRounds },
  { id: "three-sentences", title: "Build 3 sentences in Sentence Builder", target: 3, xp: MISSION_XP, progress: (s) => s.sentences },
];

/** Today's 3 missions. Everyone gets the same ones on the same day. */
export function dailyMissions(key: string): Goal[] {
  const random = seededRandom(hashString(key));
  const pool = [...missionPool];
  const picked: Goal[] = [accuracyMission];
  while (picked.length < 3 && pool.length) picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  return picked;
}

const weeklyPool: Goal[] = [
  { id: "week-rounds", title: "Type 8 passages at 90%+ accuracy", target: 8, xp: WEEKLY_XP, progress: (s) => s.goodRounds },
  { id: "week-writing", title: "Write your own version 3 times", target: 3, xp: WEEKLY_XP, progress: (s) => s.writings },
  { id: "week-days", title: "Practise on 4 different days", target: 4, xp: WEEKLY_XP, progress: (s) => s.activeDays },
  { id: "week-daily", title: "Finish 4 Daily Challenges", target: 4, xp: WEEKLY_XP, progress: (s) => s.dailyRounds },
  { id: "week-words", title: "Learn 10 words in Word Guess", target: 10, xp: WEEKLY_XP, progress: (s) => s.wordsSolved },
  { id: "week-match", title: "Match 9 rounds in Vocabulary Match", target: 9, xp: WEEKLY_XP, progress: (s) => s.matchRounds },
  { id: "week-sentences", title: "Build 15 sentences in Sentence Builder", target: 15, xp: WEEKLY_XP, progress: (s) => s.sentences },
];

/** This week's challenge (one per week). */
export function weeklyChallenge(week: string): Goal {
  return weeklyPool[hashString(week) % weeklyPool.length];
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
