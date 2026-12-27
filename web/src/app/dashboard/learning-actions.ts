"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStep } from "@/content/learning/steps";
import { allWords } from "@/content/learning/vocabulary";
import { reviewTask } from "@/lib/ai/task-review";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { canReview, createSubmission, getSubmission, saveAiReview } from "@/lib/db/classroom";
import { completeLesson, finishMockAttempt, getLearning, getLesson, getMock, getMockAttempt, getMockSets, getSet, listLessons, reviewWord, saveAttempt, startMockAttempt, type SectionScore } from "@/lib/db/learning";
import { recordLesson } from "@/lib/db/typing-progress";
import { createTicket, hideReviewPrompt, saveReview, shouldAskReview } from "@/lib/db/platform";
import { actionUser, canOpenLesson, canOpenMock, canOpenSet, getAccess } from "@/lib/learning/access";
import { countWords, gradeQuestions, percent } from "@/lib/learning/grading";
import type { ActionResult, Graded, GradedAnswer, LessonResult } from "@/lib/learning/types";

// What students do in the dashboard. Teachers and the admin can try everything too.
// Answers are always marked here on the server, never in the browser.

type GradeResult = { ok: true; graded: Graded } | { ok: false; error: string };
const answersSchema = z.record(z.string().max(40), z.string().max(300));
const everyone = ["student", "teacher", "admin"] as const;
const signIn = { ok: false as const, error: "Please log in again." };

/** The lesson, if this person may open it. */
async function openLesson(user: { id: string; role: string }, lessonId: string) {
  const lesson = await getLesson(String(lessonId));
  return lesson && (user.role !== "student" || lesson.published) && canOpenLesson(await getAccess(user), lesson) ? lesson : null;
}

/** Marks one quiz question, so the lesson can answer straight away. */
export async function checkLessonAnswerAction(lessonId: string, questionId: string, given: string): Promise<{ ok: true; answer: GradedAnswer } | { ok: false; error: string }> {
  const user = await actionUser([...everyone]);
  if (!user) return signIn;
  const lesson = await openLesson(user, lessonId);
  const question = lesson?.quiz.find((item) => item.id === questionId);
  if (!question) return { ok: false, error: "This lesson isn't open." };
  return { ok: true, answer: gradeQuestions([question], { [question.id]: String(given).slice(0, 300) }).answers[0] };
}

/** Finishes a lesson: marks the whole quiz, saves the best score and gives XP. */
export async function submitLessonAction(lessonId: string, input: Record<string, string>): Promise<({ ok: true } & LessonResult) | { ok: false; error: string }> {
  const user = await actionUser([...everyone]);
  if (!user) return signIn;
  const answers = answersSchema.safeParse(input);
  const lesson = await openLesson(user, lessonId);
  if (!answers.success || !lesson) return { ok: false, error: "This lesson isn't open." };
  const graded = gradeQuestions(lesson.quiz, answers.data);
  if (user.role !== "student") return { ok: true, graded, reward: null };
  const first = await completeLesson(user.id, lesson.id, graded.total ? percent(graded.correct, graded.total) : null);
  const reward = await recordLesson(user.id, lesson, graded, first);
  const askReview = (await shouldAskReview(user.id, "lesson")) ? { stage: first ? await finishedStage(user.id, lesson.stepId) : null } : null;
  revalidatePath("/dashboard", "layout");
  return { ok: true, graded, reward, askReview };
}

/** The name of this stage if the student has now done all of its lessons. */
async function finishedStage(userId: string, stepId: string) {
  const [lessons, learning] = await Promise.all([listLessons(), getLearning(userId)]);
  const done = new Set(learning.lessons.map((item) => item.id));
  return lessons.every((lesson) => lesson.stepId !== stepId || done.has(lesson.id)) ? (getStep(stepId)?.label ?? null) : null;
}

export async function submitPracticeAction(setId: string, input: Record<string, string>): Promise<GradeResult> {
  const user = await actionUser([...everyone]);
  if (!user) return signIn;
  const answers = answersSchema.safeParse(input);
  const set = await getSet(String(setId));
  if (!answers.success || !set || (user.role === "student" && (!set.published || set.mockOnly)) || !canOpenSet(await getAccess(user), set)) return { ok: false, error: "This practice set isn't open." };
  const graded = gradeQuestions(set.questions, answers.data);
  if (user.role === "student") {
    await saveAttempt({ userId: user.id, setId: set.id, title: set.title, skill: set.skill, correct: graded.correct, total: graded.total });
    revalidatePath("/dashboard", "layout");
  }
  return { ok: true, graded };
}

export async function startMockAction(mockId: string): Promise<ActionResult> {
  const user = await actionUser(["student"]);
  if (!user) return { ok: false, error: "Mock tests are for student accounts." };
  const mock = await getMock(String(mockId));
  if (!mock?.published) return { ok: false, error: "This test isn't available." };
  if (mock.opensAt && mock.opensAt > new Date()) return { ok: false, error: "This test isn't open yet." };
  if (!canOpenMock(await getAccess(user), mock)) return { ok: false, error: "This test is part of a paid plan." };
  return { ok: true, id: await startMockAttempt(user.id, mock), message: "Good luck!" };
}

export async function finishMockAction(attemptId: string, answersInput: unknown, textsInput: unknown): Promise<ActionResult> {
  const user = await actionUser(["student"]);
  if (!user) return signIn;
  const answers = z.record(z.string().max(60), answersSchema).safeParse(answersInput);
  const texts = z.record(z.string().max(60), z.string().max(12_000)).safeParse(textsInput);
  const attempt = await getMockAttempt(String(attemptId));
  if (!answers.success || !texts.success || !attempt || attempt.userId !== user.id) return { ok: false, error: "We couldn't read this test." };
  if (attempt.finishedAt) return { ok: true };
  const mock = await getMock(attempt.mockId);
  if (!mock) return { ok: false, error: "This test was removed." };

  const sets = await getMockSets(mock);
  const scores: SectionScore[] = [];
  const kept: Record<string, Record<string, string>> = {};
  for (const set of sets) {
    if (!set.questions.length) continue;
    const given = answers.data[set.id] ?? {};
    const graded = gradeQuestions(set.questions, given);
    kept[set.id] = Object.fromEntries(graded.answers.map((item) => [item.id, item.given]));
    const row = scores.find((item) => item.skill === set.skill);
    if (row) {
      row.correct += graded.correct;
      row.total += graded.total;
    } else scores.push({ skill: set.skill, correct: graded.correct, total: graded.total });
  }
  // Only the first call saves, so writing isn't sent to the teacher twice.
  if (!(await finishMockAttempt(attempt._id, user.id, scores, kept))) return { ok: true };
  for (const set of sets) {
    const text = (texts.data[set.id] ?? "").trim();
    if (text && (set.skill === "writing" || set.skill === "speaking")) {
      await createSubmission({ userId: user.id, setId: set.id, title: `${mock.title}: ${set.title}`, task: set.text, skill: set.skill, text, words: countWords(text) });
    }
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function reviewWordAction(wordId: string, known: boolean): Promise<ActionResult> {
  const user = await actionUser([...everyone]);
  if (!user) return signIn;
  if (!allWords.some((word) => word.id === wordId)) return { ok: false, error: "Unknown word." };
  await reviewWord(user.id, wordId, known === true);
  return { ok: true };
}

export async function aiFeedbackAction(submissionId: string): Promise<ActionResult> {
  const user = await actionUser([...everyone]);
  if (!user) return signIn;
  const submission = await getSubmission(String(submissionId));
  if (!submission || (submission.userId !== user.id && !(await canReview(user, submission)))) return { ok: false, error: "We couldn't find this work." };
  if (submission.words < 20) return { ok: false, error: "The AI needs at least 20 written words." };
  if (submission.aiReview) return { ok: true };
  if (!(await checkRateLimit(`task-review-${user.id}`, 10, 3_600_000))) return { ok: false, error: "You've used AI feedback many times. Please try again in an hour." };
  const result = await reviewTask(submission.skill, submission.task, submission.text);
  if (!result.ok) return result;
  await saveAiReview(submission._id, result.review);
  revalidatePath("/dashboard/feedback", "layout");
  return { ok: true, message: "AI feedback is ready" };
}

export async function submitReviewAction(data: FormData): Promise<ActionResult> {
  const user = await actionUser(["student", "teacher"]);
  if (!user) return signIn;
  const parsed = z
    .object({ rating: z.coerce.number("Choose your stars.").int().min(1, "Choose your stars.").max(5), goal: z.string().trim().min(2, "Tell us what you learn or teach.").max(40), text: z.string().trim().min(20, "Write at least 20 characters.").max(300, "Keep it under 300 characters.") })
    .safeParse(Object.fromEntries(data));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  await saveReview(user.id, { ...parsed.data, name: user.name, role: user.role === "teacher" ? "teacher" : "student" });
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Thank you! The admin will check it first." };
}

export async function hideReviewPromptAction(until: "later" | "never"): Promise<ActionResult> {
  const user = await actionUser(["student", "teacher"]);
  if (!user) return signIn;
  await hideReviewPrompt(user.id, until === "never" ? "never" : "later");
  return { ok: true };
}

export async function supportMessageAction(data: FormData): Promise<ActionResult> {
  // Waiting and rejected accounts can ask for help too.
  const { getSession } = await import("@/lib/auth/session");
  const user = (await getSession())?.user;
  if (!user) return signIn;
  const parsed = z
    .object({ subject: z.string().trim().min(3, "Add a short subject.").max(100), message: z.string().trim().min(10, "Tell us a little more.").max(2000) })
    .safeParse(Object.fromEntries(data));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!(await checkRateLimit(`support-${user.id}`, 5, 3_600_000))) return { ok: false, error: "You've sent several messages. Please wait for a reply." };
  await createTicket({ ...parsed.data, userId: user.id, name: user.name, email: user.email, role: String(user.role ?? "student") });
  revalidatePath("/dashboard/help");
  return { ok: true, message: "Message sent" };
}
