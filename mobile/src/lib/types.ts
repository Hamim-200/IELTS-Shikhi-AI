import type { Level } from "@/lib/games/words";

// What the website sends to the app (web/src/app/api/mobile). Dates arrive as ISO text.

export type Role = "student" | "teacher" | "admin";
export type Status = "pending" | "approved" | "rejected";
export type Track = "basic" | "ielts";
export type Skill = "listening" | "reading" | "writing" | "speaking" | "grammar";

export type User = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role | null;
  status: Status;
  phone: string | null;
  institution: string | null;
};
export type Me = { user: User; notices: string[]; announcement: string };

export type Mistake = { wrong: string; right: string; whyBn: string };
export type PublicQuestion = { id: string; type: "mcq" | "tfng" | "gap"; prompt: string; options?: string[] };
export type GradedAnswer = { id: string; given: string; correct: boolean; answer: string; explain: string };
export type Graded = { correct: number; total: number; answers: GradedAnswer[] };
export type Reward = { xp: number; lines: { label: string; xp: number }[]; newBadges: string[]; level: number; leveledUp: boolean; streak?: number };
export type LessonResult = { graded: Graded; reward: Reward | null };

export type Lesson = {
  id: string;
  title: string;
  titleBn: string;
  minutes: number;
  body: string;
  bodyBn: string;
  mistakes: Mistake[];
  link: string;
};
export type LessonCard = { id: string; title: string; titleBn: string; minutes: number; free: boolean; locked: boolean; done: boolean; score: number | null };
export type PathStep = { id: string; label: string; title: string; summary: string; lessons: LessonCard[] };
export type PathTrack = { id: Track; label: string; phases: { id: string; label: string; title: string; steps: PathStep[] }[] };

export type ScheduleItem = { id: string; title: string; kind: "class" | "deadline" | "exam"; at: string; note: string; course: string };

export type StudentHome = {
  role: "student";
  next: (LessonCard & { stepLabel: string }) | null;
  track: Track;
  trackPercent: number;
  lessonsDone: number;
  lessonsTotal: number;
  practiceAverage: number | null;
  practiceCount: number;
  reviewed: number;
  waiting: number;
  xp: number;
  level: { level: number; title: string; current: number; needed: number; percent: number };
  streak: number;
  missions: Goal[];
  upcoming: ScheduleItem[];
};
export type TeacherHome = { role: "teacher"; waiting: WorkRow[]; waitingCount: number; students: number; courses: number; upcoming: ScheduleItem[] };
export type AdminHome = { role: "admin"; pending: number; students: number; teachers: number; active: number; plans: number; waiting: number; openTickets: number };
export type Home = StudentHome | TeacherHome | AdminHome;

export type SetCard = { id: string; skill: Skill; title: string; focus: string; minutes: number; questions: number; free: boolean; locked: boolean; best: number | null };
export type PracticeSet = {
  id: string;
  skill: Skill;
  title: string;
  focus: string;
  minutes: number;
  instructions: string;
  text: string;
  table?: string[][];
  tipBn: string;
  minWords: number;
  questions: PublicQuestion[];
};

export type MockCard = { id: string; title: string; description: string; minutes: number; parts: { skill: Skill; sets: number; minutes: number }[]; free: boolean; locked: boolean; opensAt: string | null };
export type SectionScore = { skill: Skill; correct: number; total: number; band: string | null };
export type MockResult = { id: string; title: string; finishedAt: string; scores: SectionScore[] };
export type MockList = { mocks: MockCard[]; results: MockResult[] };
export type MockAttempt = { id: string; title: string; startedAt: string; finishedAt: string | null; scores: SectionScore[]; sets: PracticeSet[]; review: Record<string, GradedAnswer[]> };

export type Word = { id: string; word: string; type: string; meaningBn: string; meaning: string; example: string; due: boolean; box: number | null };
export type WordDeck = { id: string; title: string; titleBn: string; words: Word[] };

export type Goal = { id: string; title: string; target: number; value: number; xp: number; done: boolean };
export type Rewards = {
  xp: number;
  weekXp: number;
  level: StudentHome["level"];
  streak: number;
  missions: Goal[];
  weekly: Goal;
  badges: { id: string; title: string; description: string; earned: boolean }[];
  leaders: { rank: number; name: string; xp: number; me: boolean }[];
};

/** Shown on the start page of every game. */
export type PlayerStats = { xp: number; streak: number; level: number };
export type GameLevel = { level: Level; total: number; done: number; open: boolean };
export type GameWord = { id: string; word: string; level: Level; meaningBn: string; meaning: string; example: string; synonym: string; synonymBn: string };

export type WordGuessHome = PlayerStats & { flights: number; levels: GameLevel[] };
export type LessonItem = {
  word: GameWord;
  options: { word: string; meaningBn: string }[];
  letters: string[];
  misses: number;
  learned: boolean;
  reviewed: boolean;
  reward: Reward | null;
};
/** One session of Word Guess. flight: finished sessions before this one. */
export type WordLesson = { id: string; level: Level; items: LessonItem[]; finished: boolean; flight: number };

/** quilt: true for each patch sewn without a mistake. */
export type VocabMatchHome = PlayerStats & { quilt: boolean[]; levels: GameLevel[] };
/** right is null when the game sewed the pair for the player. */
export type Try = { left: number; right: number | null };
export type MatchSet = { id: string; level: Level; words: GameWord[]; orders: number[][]; done: number; misses: number; rewards: (Reward | null)[]; finished: boolean; quilt: boolean[] };

/** town: true for each building made without a mistake. */
export type SentenceBuilderHome = PlayerStats & { town: boolean[]; levels: GameLevel[] };
export type BuildItem = { bricks: string[]; bangla: string; spare: string; yard: string[]; misses: number; built: boolean; fixed: boolean; reward: Reward | null };
export type SentenceBuild = {
  id: string;
  level: Level;
  pattern: { id: string; level: Level; name: string; parts: { en: string; bn: string }[]; tip: string };
  items: BuildItem[];
  finished: boolean;
  town: boolean[];
};

export type Passage = { id: string; title: string; passage: string; passageBn: string; keyWords: { word: string; meaningBn: string }[]; questions: string[]; state: "done" | "open" | "locked" };
export type TypingHome = PlayerStats & { bestWpm: number; passages: Passage[]; dailyId: string | null; doubleXp: boolean; recent: { title: string; wpm: number | null; accuracy: number | null; at: string }[] };
export type TypingStats = { wpm: number; accuracy: number; completed: boolean; uncorrectedErrors: number; mistakes: { word: string; count: number }[] };
export type WritingReview = {
  summary: string;
  scores: { task: number; grammar: number; vocabulary: number; organisation: number };
  strengths: string[];
  mistakes: { original: string; correction: string; explanation: string; explanationBn?: string }[];
  improvements: string[];
  improvedVersion: string;
  nextStep: string;
};

export type Progress = {
  tracks: { id: Track; label: string; done: number; total: number }[];
  skills: { skill: Skill; percent: number; sets: number }[];
  recent: { title: string; skill: Skill; correct: number; total: number; at: string }[];
};

export type WorkRow = { id: string; title: string; skill: "writing" | "speaking"; student: string; status: "waiting" | "reviewed"; at: string };
export type AiReview = { summary: string; summaryBn: string; strengths: string[]; improvements: string[]; mistakes: { original: string; correction: string; explanationBn: string }[] };
export type Work = WorkRow & {
  task: string;
  text: string;
  words: number;
  hasAudio: boolean;
  labels: string[];
  feedback: { scores: { label: string; score: number }[]; comment: string; teacherName: string; at: string } | null;
  aiReview: AiReview | null;
};

export type Notice = { id: string; title: string; body: string; href?: string; date?: string };
export type Course = { id: string; title: string; description: string; track: Track; students: number; active: boolean };
export type Person = { id: string; name: string; email: string; image: string | null; phone: string; institution: string; role: "student" | "teacher"; status: Status; at: string };
export type StudentRow = { id: string; name: string; image: string | null; lessonsDone: number; practiceAverage: number | null; mocks: number };
export type Ticket = { id: string; subject: string; message: string; reply: string; open: boolean; name: string; at: string };
export type SiteReview = { id: string; name: string; goal: string; rating: number; text: string; status: "pending" | "approved" | "rejected" };

export type HomeworkDraft = { studentText: string; scores: { label: string; band: number }[]; comment: string; corrections: { original: string; correction: string; why: string }[] };
export type PlanItem = { courseId: string; title: string; kind: ScheduleItem["kind"]; date: string; time: string; note: string };

export type SiteConfig = { google: boolean };
