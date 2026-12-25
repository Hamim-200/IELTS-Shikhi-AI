"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { outlineTracks } from "@/content/outline";
import { isPlanId } from "@/content/pricing";
import { addEvent, canReview, deleteCourse, deleteEvent, getCourse, getSubmission, listMembers, saveCourse, saveFeedback } from "@/lib/db/classroom";
import { deleteLesson, deleteMock, deleteSet, getMock, listSets, saveLesson, saveMock, saveSet } from "@/lib/db/learning";
import { grantPlan, removePlan } from "@/lib/db/payments";
import { notify, replyTicket, saveSettings, setReviewStatus, type ReviewStatus } from "@/lib/db/platform";
import { actionUser } from "@/lib/learning/access";
import { EVENT_KINDS, SKILLS, TFNG, eventKinds, type ActionResult } from "@/lib/learning/types";
import { normalizeAnswer } from "@/lib/learning/grading";

// What teachers and the admin manage. Every action checks the role again on the server.

const denied: ActionResult = { ok: false, error: "You're not allowed to do this." };
/** The browser can send anything, so an id is always turned into text before the database sees it. */
const itemId = (id: unknown) => (id ? String(id) : null);
const refresh = () => revalidatePath("/dashboard", "layout");
const bad = (error: z.ZodError): ActionResult => ({ ok: false, error: error.issues[0]?.message ?? "Please check the form." });
const stepIds = new Set(outlineTracks.flatMap((track) => track.phases.flatMap((phase) => phase.steps.map((step) => step.id))));
const on = z.preprocess((value) => value === "on", z.boolean());
const text = (max: number) => z.string().trim().max(max, `Use at most ${max} characters.`).default("");

/** A date-time field is typed in Bangladesh time. */
function dhakaDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+06:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

const questionSchema = z
  .object({
    type: z.enum(["mcq", "tfng", "gap"]),
    prompt: z.string().trim().min(3, "Every question needs a text.").max(500),
    options: z.array(z.string().trim().min(1).max(200)).max(10).optional(),
    answers: z.array(z.string().trim().min(1, "Every question needs a correct answer.").max(200)).min(1, "Every question needs a correct answer.").max(10),
    explain: z.string().trim().max(500),
  })
  .superRefine((question, ctx) => {
    const choices = question.type === "tfng" ? TFNG : question.options ?? [];
    if (question.type === "mcq" && new Set(choices.map(normalizeAnswer)).size < 2) ctx.addIssue({ code: "custom", message: "A multiple choice question needs at least two different choices." });
    if (question.type !== "gap" && !choices.includes(question.answers[0])) ctx.addIssue({ code: "custom", message: `Choose the correct answer for: ${question.prompt.slice(0, 60)}` });
  });

function readQuestions(data: FormData) {
  let raw: unknown = [];
  try {
    raw = JSON.parse(String(data.get("questions") ?? "[]"));
  } catch {}
  const parsed = z.array(questionSchema).max(40, "Use at most 40 questions.").safeParse(raw);
  return parsed.success ? { ok: true as const, list: parsed.data.map((item, index) => ({ id: `q${index + 1}`, ...item })) } : { ok: false as const, error: bad(parsed.error) };
}

export async function saveLessonAction(id: string | null, data: FormData): Promise<ActionResult> {
  const user = await actionUser(["teacher", "admin"]);
  if (!user) return denied;
  const parsed = z
    .object({
      stepId: z.string().refine((value) => stepIds.has(value), "Choose a stage or step."),
      title: z.string().trim().min(3, "The title needs at least 3 characters.").max(120),
      titleBn: text(160),
      minutes: z.coerce.number().int().min(1).max(180),
      body: z.string().trim().min(40, "The lesson needs at least 40 characters.").max(20_000),
      bodyBn: text(20_000),
      link: z.string().trim().max(500).default("").refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), "The link must start with http:// or https://"),
      mistakes: text(4000),
      free: on,
      published: on,
    })
    .safeParse(Object.fromEntries(data));
  if (!parsed.success) return bad(parsed.error);
  const quiz = readQuestions(data);
  if (!quiz.ok) return quiz.error;
  const mistakes = parsed.data.mistakes.split("\n").map((line) => line.split("=>").map((part) => part.trim())).filter((parts) => parts[0] && parts[1]).slice(0, 12).map(([wrong, right, whyBn = ""]) => ({ wrong, right, whyBn }));
  const saved = await saveLesson(itemId(id), { ...parsed.data, mistakes, quiz: quiz.list }, user);
  if (!saved) return { ok: false, error: "You can only edit your own lessons." };
  refresh();
  return { ok: true, message: "Lesson saved", id: saved };
}
export async function deleteLessonAction(id: string): Promise<ActionResult> {
  const user = await actionUser(["teacher", "admin"]);
  if (!user) return denied;
  if (!(await deleteLesson(String(id), user))) return { ok: false, error: "You can only delete your own lessons." };
  refresh();
  return { ok: true, message: "Lesson deleted" };
}

export async function saveSetAction(id: string | null, data: FormData): Promise<ActionResult> {
  const user = await actionUser(["teacher", "admin"]);
  if (!user) return denied;
  const parsed = z
    .object({
      skill: z.enum(SKILLS),
      title: z.string().trim().min(3, "The title needs at least 3 characters.").max(120),
      focus: text(120),
      minutes: z.coerce.number().int().min(1).max(180),
      instructions: text(1000),
      text: text(20_000),
      tipBn: text(1000),
      model: text(10_000),
      minWords: z.coerce.number().int().min(0).max(1000).default(0),
      free: on,
      published: on,
      mockOnly: on,
    })
    .safeParse(Object.fromEntries(data));
  if (!parsed.success) return bad(parsed.error);
  const questions = readQuestions(data);
  if (!questions.ok) return questions.error;
  const open = parsed.data.skill === "writing" || parsed.data.skill === "speaking";
  if (!open && !questions.list.length) return { ok: false, error: "Add at least one question." };
  if (parsed.data.skill !== "grammar" && parsed.data.text.length < 20) return { ok: false, error: "Add the passage, script or task." };
  const saved = await saveSet(itemId(id), { ...parsed.data, questions: open ? [] : questions.list }, user);
  if (!saved) return { ok: false, error: "You can only edit your own sets." };
  refresh();
  return { ok: true, message: "Practice set saved", id: saved };
}
export async function deleteSetAction(id: string): Promise<ActionResult> {
  const user = await actionUser(["teacher", "admin"]);
  if (!user) return denied;
  const result = await deleteSet(String(id), user);
  if (result === "used") return { ok: false, error: "A mock test uses this set. Remove it from the test first." };
  if (result === "denied") return { ok: false, error: "You can only delete your own sets." };
  refresh();
  return { ok: true, message: "Practice set deleted" };
}

export async function saveMockAction(id: string | null, data: FormData): Promise<ActionResult> {
  const user = await actionUser(["admin"]);
  if (!user) return denied;
  const parsed = z.object({ title: z.string().trim().min(3, "Add a title.").max(120), description: text(500), opensAt: z.string().default(""), free: on, published: on }).safeParse(Object.fromEntries(data));
  if (!parsed.success) return bad(parsed.error);
  const known = new Set((await listSets({ all: true })).map((set) => set.id));
  const setIds = data.getAll("setIds").map(String).filter((item) => known.has(item));
  if (!setIds.length) return { ok: false, error: "Choose at least one practice set." };
  const opensAt = parsed.data.opensAt ? dhakaDate(parsed.data.opensAt) : null;
  if (parsed.data.opensAt && !opensAt) return { ok: false, error: "Check the opening date." };
  const saved = await saveMock(itemId(id), { ...parsed.data, opensAt, setIds }, user);
  if (!saved) return { ok: false, error: "We couldn't find this test." };
  refresh();
  return { ok: true, message: "Mock test saved" };
}
export async function deleteMockAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  if (!(await getMock(String(id))) || !(await deleteMock(String(id)))) return { ok: false, error: "We couldn't find this test." };
  refresh();
  return { ok: true, message: "Mock test deleted" };
}

export async function saveCourseAction(id: string | null, data: FormData): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const parsed = z.object({ title: z.string().trim().min(3, "Add a title.").max(120), description: text(500), track: z.enum(["basic", "ielts"]), teacherId: z.string().min(1, "Choose a teacher."), active: on }).safeParse(Object.fromEntries(data));
  if (!parsed.success) return bad(parsed.error);
  const [teachers, students] = await Promise.all([listMembers("teacher", { ids: [parsed.data.teacherId], approved: true }), listMembers("student", { ids: data.getAll("studentIds").map(String), approved: true })]);
  if (!teachers.length) return { ok: false, error: "Choose an approved teacher." };
  const old = id ? await getCourse(String(id)) : null;
  const studentIds = students.map((student) => student.id);
  if (!(await saveCourse(itemId(id), { ...parsed.data, studentIds }))) return { ok: false, error: "We couldn't find this course." };
  if (old?.teacherId !== parsed.data.teacherId) await notify([parsed.data.teacherId], { title: "You have a new course", body: parsed.data.title, href: "/dashboard/courses" });
  await notify(studentIds.filter((student) => !old?.studentIds.includes(student)), { title: "You joined a course", body: `${parsed.data.title}, with ${teachers[0].name}`, href: "/dashboard/schedule" });
  refresh();
  return { ok: true, message: "Course saved" };
}
export async function deleteCourseAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  if (!(await deleteCourse(String(id)))) return { ok: false, error: "We couldn't find this course." };
  refresh();
  return { ok: true, message: "Course deleted" };
}

export async function addEventAction(data: FormData): Promise<ActionResult> {
  const user = await actionUser(["teacher"]);
  if (!user) return denied;
  const parsed = z.object({ courseId: z.string().min(1, "Choose a course."), title: z.string().trim().min(3, "Add a title.").max(120), kind: z.enum(EVENT_KINDS), at: z.string(), note: text(500) }).safeParse(Object.fromEntries(data));
  if (!parsed.success) return bad(parsed.error);
  const at = dhakaDate(parsed.data.at);
  if (!at) return { ok: false, error: "Choose a date and time." };
  const course = await getCourse(parsed.data.courseId);
  if (!course || course.teacherId !== user.id) return denied;
  await addEvent({ ...parsed.data, at, teacherId: user.id });
  await notify(course.studentIds, { title: `New ${eventKinds[parsed.data.kind].label.toLowerCase()}`, body: `${parsed.data.title} (${course.title})`, href: "/dashboard/schedule" });
  refresh();
  return { ok: true, message: "Added to the schedule" };
}
export async function deleteEventAction(id: string): Promise<ActionResult> {
  const user = await actionUser(["teacher"]);
  if (!user || !(await deleteEvent(String(id), user.id))) return denied;
  refresh();
  return { ok: true, message: "Removed" };
}

export async function saveFeedbackAction(id: string, data: FormData): Promise<ActionResult> {
  const user = await actionUser(["teacher", "admin"]);
  if (!user) return denied;
  const submission = await getSubmission(String(id));
  if (!submission || !(await canReview(user, submission))) return denied;
  const comment = z.string().trim().min(10, "Write at least 10 characters of feedback.").max(5000).safeParse(data.get("comment"));
  if (!comment.success) return bad(comment.error);
  const labels = submission.skill === "writing" ? ["Task", "Coherence", "Vocabulary", "Grammar"] : ["Fluency", "Vocabulary", "Grammar", "Pronunciation"];
  const scores = labels.flatMap((label) => {
    const value = Number(data.get(`score-${label}`));
    return value >= 1 && value <= 9 && Number.isInteger(value * 2) ? [{ label, score: value }] : [];
  });
  await saveFeedback(submission._id, { scores, comment: comment.data, teacherId: user.id, teacherName: user.name, at: new Date() });
  await notify([submission.userId], { title: "Your feedback is ready", body: submission.title, href: `/dashboard/feedback/${submission._id}` });
  refresh();
  return { ok: true, message: "Feedback sent" };
}

export async function reviewStatusAction(id: string, status: ReviewStatus): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  if (status !== "approved" && status !== "rejected") return { ok: false, error: "Unknown status." };
  if (!(await setReviewStatus(String(id), status))) return { ok: false, error: "We couldn't find this review." };
  refresh();
  revalidatePath("/");
  return { ok: true, message: status === "approved" ? "Shown on the homepage" : "Hidden" };
}

export async function grantPlanAction(data: FormData): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const planId = data.get("planId");
  const months = Number(data.get("months"));
  const [student] = await listMembers("student", { ids: [String(data.get("userId"))], approved: true });
  if (!student || !isPlanId(planId) || !Number.isInteger(months) || months < 1 || months > 24) return { ok: false, error: "Choose a student, a plan and 1 to 24 months." };
  await grantPlan(student.id, planId, months);
  await notify([student.id], { title: "A plan is open for you", body: "Your new lessons and tests are ready.", href: "/dashboard/learning-path" });
  refresh();
  return { ok: true, message: `Plan opened for ${student.name}` };
}
export async function removePlanAction(userId: string, planId: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  if (!isPlanId(planId) || !(await removePlan(String(userId), planId))) return { ok: false, error: "This plan isn't active." };
  refresh();
  return { ok: true, message: "Access ended" };
}

export async function saveSettingsAction(data: FormData): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const parsed = z.object({ announcement: text(300), supportEmail: z.union([z.literal(""), z.email("Check the support email.")]).default(""), supportPhone: text(40), openAccess: on }).safeParse(Object.fromEntries(data));
  if (!parsed.success) return bad(parsed.error);
  await saveSettings(parsed.data);
  refresh();
  return { ok: true, message: "Settings saved" };
}

export async function replyTicketAction(id: string, data: FormData): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const reply = String(data.get("reply") ?? "").trim().slice(0, 2000);
  if (reply.length < 2) return { ok: false, error: "Write a reply." };
  const ticket = await replyTicket(String(id), reply);
  if (!ticket) return { ok: false, error: "We couldn't find this message." };
  await notify([ticket.userId], { title: "Support replied to you", body: ticket.subject, href: "/dashboard/help" });
  refresh();
  return { ok: true, message: "Reply sent" };
}
