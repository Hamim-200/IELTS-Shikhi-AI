// Shared types for lessons, practice, mock tests and student work.

export const SKILLS = ["listening", "reading", "writing", "speaking", "grammar"] as const;
export type Skill = (typeof SKILLS)[number];

export const skillLabels: Record<Skill, string> = {
  listening: "Listening",
  reading: "Reading",
  writing: "Writing",
  speaking: "Speaking",
  grammar: "Grammar",
};

export type QuestionType = "mcq" | "tfng" | "gap";
export const TFNG = ["True", "False", "Not Given"];

export type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  /** Choices for "mcq". "tfng" always uses True / False / Not Given. */
  options?: string[];
  /** Every accepted answer. For mcq and tfng: the text of the right choice. */
  answers: string[];
  /** Why this is the answer. Shown after the student submits. */
  explain: string;
};

/** What the browser gets before the student submits: no answers. */
export type PublicQuestion = Omit<Question, "answers" | "explain">;

// What a teacher can put on the schedule.
export const EVENT_KINDS = ["class", "deadline", "exam"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];
export const eventKinds: Record<EventKind, { label: string; tone: "blue" | "amber" | "red" }> = {
  class: { label: "Class", tone: "blue" },
  deadline: { label: "Deadline", tone: "amber" },
  exam: { label: "Exam", tone: "red" },
};

export type Author = { id: string; name: string } | null;

export type Mistake = { wrong: string; right: string; whyBn: string };

export type Lesson = {
  id: string;
  /** The step in content/outline.ts, for example "ielts-step-04". */
  stepId: string;
  order: number;
  title: string;
  titleBn: string;
  minutes: number;
  /** Simple formatting: "## Heading", "- list", "**bold**". */
  body: string;
  bodyBn: string;
  /** Common mistakes of Bangla speakers. */
  mistakes: Mistake[];
  quiz: Question[];
  /** Optional link to a video, PDF or other material. */
  link: string;
  /** Open to students without a paid plan. */
  free: boolean;
  published: boolean;
  createdBy: Author;
};

export type PracticeSet = {
  id: string;
  skill: Skill;
  title: string;
  /** What it trains, for example "True / False / Not Given". */
  focus: string;
  minutes: number;
  order: number;
  instructions: string;
  /** Reading passage, listening script ("Name: line"), or the writing / speaking task. */
  text: string;
  /** Data for a Writing Task 1 table. The first row is the header. */
  table?: string[][];
  tipBn: string;
  questions: Question[];
  /** Writing and speaking: a sample answer, shown after submitting. */
  model: string;
  minWords: number;
  free: boolean;
  published: boolean;
  /** Only used inside mock tests, so students don't see it before the test. */
  mockOnly: boolean;
  createdBy: Author;
};

export type PublicSet = Omit<PracticeSet, "questions" | "model"> & { questions: PublicQuestion[] };

export type MockExam = {
  id: string;
  title: string;
  description: string;
  setIds: string[];
  order: number;
  free: boolean;
  published: boolean;
  opensAt: Date | null;
  createdBy: Author;
};

export type GradedAnswer = { id: string; given: string; correct: boolean; answer: string; explain: string };
export type Graded = { correct: number; total: number; answers: GradedAnswer[] };
/** What a student gets for finishing a lesson. */
export type LessonReward = { xp: number; lines: { label: string; xp: number }[]; newBadges: string[]; level: number; leveledUp: boolean; streak: number };
/** `askReview` asks what the student thinks of the site. `stage` is set when this lesson finished a whole stage. */
export type LessonResult = { graded: Graded; reward: LessonReward | null; askReview?: { stage: string | null } | null };
export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string };
