"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { checkHomework, fillSheet, planSchedule, type HomeworkDraft } from "@/lib/ai/teacher";
import { addEvent, canReview, getSubmission, listCourses, listEvents, listMembers, teacherStudentIds } from "@/lib/db/classroom";
import { getLearning, listAttempts, listMockAttempts } from "@/lib/db/learning";
import { notify } from "@/lib/db/platform";
import { actionUser } from "@/lib/learning/access";
import { countWords, percent } from "@/lib/learning/grading";
import { EVENT_KINDS, SKILLS, eventKinds, skillLabels, type EventKind } from "@/lib/learning/types";
import { SHEET_LIMITS, parseRef, safeFormula, type CellEdit } from "@/lib/sheets/refs";

// The teacher's AI assistant. The AI only prepares drafts. Nothing is saved or sent
// until the teacher confirms it with saveScheduleAction here or saveFeedbackAction in manage-actions.ts.

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });

/** The teacher, if they may ask the AI now: 30 requests per 10 minutes. */
async function assistantUser(roles: ("teacher" | "admin")[] = ["teacher"]) {
  const user = await actionUser(roles);
  if (!user) return { error: fail("You're not allowed to do this.") };
  if (!(await checkRateLimit(`teacher-ai:${user.id}`, 30, 10 * 60_000))) return { error: fail("That's a lot of requests. Please wait a few minutes.") };
  return { user };
}

// ---------- Homework ----------

type HomeworkReply = { ok: true; draft: HomeworkDraft } | Fail;

/** A draft for work a student sent on the website. */
export async function draftFeedbackAction(submissionId: string): Promise<HomeworkReply> {
  const { user, error } = await assistantUser(["teacher", "admin"]);
  if (!user) return error;
  const item = await getSubmission(String(submissionId));
  if (!item || !(await canReview(user, item))) return fail("You can't open this work.");
  if (countWords(item.text) < 10) return fail("There's no written answer to check. Listen to the recording and write the feedback yourself.");
  const reply = await checkHomework({ skill: item.skill, task: item.task, text: item.text });
  return reply.ok ? { ok: true, draft: reply.data } : reply;
}

const homeworkInput = z.object({
  skill: z.enum(["writing", "speaking", "other"]),
  task: z.string().trim().max(3000, "The task is too long."),
  text: z.string().trim().max(12_000, "The homework is too long. Check it in two parts."),
  // The browser makes the photo smaller first. Server actions accept 1 MB in total.
  image: z.object({ mimeType: z.literal("image/jpeg"), data: z.string().max(950_000, "The photo is too large.").regex(/^[A-Za-z0-9+/]+=*$/) }).optional(),
});

/** Homework from outside the website: pasted text or a photo of the page. Nothing is stored. */
export async function checkHomeworkAction(input: z.input<typeof homeworkInput>): Promise<HomeworkReply> {
  const { user, error } = await assistantUser();
  if (!user) return error;
  const parsed = homeworkInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (!parsed.data.image && parsed.data.text.length < 10) return fail("Paste the homework, or add a photo of it.");
  const reply = await checkHomework(parsed.data);
  return reply.ok ? { ok: true, draft: reply.data } : reply;
}

// ---------- Schedule ----------

export type PlanItem = { courseId: string; title: string; kind: EventKind; date: string; time: string; note: string };

const HOUR = 3_600_000;
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", dateStyle: "short" }); // 2026-12-22
const weekday = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", weekday: "long" });
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", timeStyle: "short" });

export async function planScheduleAction(request: string): Promise<{ ok: true; items: PlanItem[]; message: string } | Fail> {
  const { user, error } = await assistantUser();
  if (!user) return error;
  const text = z.string().trim().min(5, "Write what you want to plan.").max(1500, "Please make it shorter.").safeParse(request);
  if (!text.success) return fail(text.error.issues[0].message);
  const courses = await listCourses(user);
  if (!courses.length) return fail("The admin hasn't given you a course yet.");
  const taken = await listEvents(courses.map((course) => course._id), { upcoming: true, limit: 60 });
  const now = new Date();
  const code = new Map(courses.map((course, index) => [course._id, `C${index + 1}`]));
  const reply = await planSchedule({
    request: text.data,
    courses: courses.map((course) => `${code.get(course._id)}: ${course.title} (${course.studentIds.length} students)`).join("\n"),
    calendar: `Now: ${weekday.format(now)} ${day.format(now)} ${clock.format(now)}\n${Array.from({ length: 35 }, (_, index) => new Date(now.getTime() + index * 24 * HOUR)).map((date) => `${weekday.format(date)} ${day.format(date)}`).join("\n")}`,
    taken: taken.map((event) => `${day.format(event.at)} ${clock.format(event.at)} ${code.get(event.courseId)} ${event.title}`).join("\n"),
  });
  if (!reply.ok) return reply;
  const items = reply.data.items.flatMap((item) => {
    const course = courses.find((entry) => code.get(entry._id) === item.course.trim().toUpperCase());
    return course ? [{ courseId: course._id, title: item.title, kind: item.kind, date: item.date, time: item.time, note: item.note }] : [];
  });
  return { ok: true, items, message: reply.data.message || (items.length ? "" : "I couldn't make a plan from this. Name the course, the day and the time.") };
}

const planInput = z
  .array(
    z.object({
      courseId: z.string().min(1, "Choose a course."),
      title: z.string().trim().min(3, "Every item needs a title.").max(120),
      kind: z.enum(EVENT_KINDS),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Every item needs a date."),
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Every item needs a time."),
      note: z.string().trim().max(500),
    }),
  )
  .min(1, "There's nothing to add.")
  .max(20);

export async function saveScheduleAction(input: PlanItem[]): Promise<{ ok: true; message: string } | Fail> {
  const user = await actionUser(["teacher"]);
  if (!user) return fail("You're not allowed to do this.");
  const parsed = planInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const courses = new Map((await listCourses(user)).map((course) => [course._id, course]));
  const events = parsed.data.map(({ date, time, ...item }) => ({ ...item, at: new Date(`${date}T${time}:00+06:00`) }));
  // Check everything first, so either all items are added or none.
  for (const event of events) {
    if (!courses.has(event.courseId)) return fail("Choose one of your courses.");
    if (Number.isNaN(event.at.getTime())) return fail(`Check the date of "${event.title}".`);
    if (event.at < new Date()) return fail(`"${event.title}" is in the past. Choose a later time.`);
  }
  for (const event of events) {
    const course = courses.get(event.courseId)!;
    await addEvent({ ...event, teacherId: user.id });
    await notify(course.studentIds, { title: `New ${eventKinds[event.kind].label.toLowerCase()}`, body: `${event.title} (${course.title})`, href: "/dashboard/schedule" });
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: events.length === 1 ? "Added to the schedule" : `${events.length} items added to the schedule` };
}

// ---------- Sheets ----------

const sheetInput = z.object({
  instruction: z.string().trim().min(5, "Write what the AI should do with the sheet.").max(2000, "Please make the instruction shorter."),
  cells: z.array(z.object({ cell: z.string().max(10), text: z.string(), locked: z.boolean() })).max(SHEET_LIMITS.rows * SHEET_LIMITS.cols),
  mayChange: z.boolean(),
  useStudents: z.boolean(),
});

/** The teacher's students with their results, for class lists and mark sheets. No emails or phone numbers. */
async function studentTable(teacherId: string) {
  const students = (await listMembers("student", { ids: await teacherStudentIds(teacherId) })).slice(0, 60);
  const rows = await Promise.all(
    students.map(async (student) => {
      const [learning, attempts, mocks] = await Promise.all([getLearning(student.id), listAttempts(student.id), listMockAttempts(student.id)]);
      const skills = SKILLS.flatMap((skill) => {
        const list = attempts.filter((item) => item.skill === skill);
        return list.length ? [`${skillLabels[skill]} ${percent(list.reduce((sum, item) => sum + item.correct, 0), list.reduce((sum, item) => sum + item.total, 0))}%`] : [];
      });
      return `${student.name} | lessons finished: ${learning.lessons.length} | practice average: ${skills.join(", ") || "none yet"} | mock tests: ${mocks.length}`;
    }),
  );
  return rows.sort().join("\n");
}

export async function fillSheetAction(input: z.input<typeof sheetInput>): Promise<{ ok: true; edits: CellEdit[]; message: string; skipped: number } | Fail> {
  const { user, error } = await assistantUser();
  if (!user) return error;
  const parsed = sheetInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { instruction, cells, mayChange, useStudents } = parsed.data;
  const sheet = cells.map(({ cell, text, locked }) => `${cell}: ${text.replace(/\s+/g, " ").slice(0, 500)}${locked ? " (formula)" : ""}`).join("\n");
  if (sheet.length > 60_000) return fail("This sheet is too big for the AI. Copy the part you need into a smaller sheet.");
  const reply = await fillSheet({ instruction, sheet, mayChange, students: useStudents ? await studentTable(user.id) : "" });
  if (!reply.ok) return reply;

  // The AI's answer is checked here: real cells, no locked cells, only simple formulas.
  const current = new Map(cells.map((item) => [item.cell, item]));
  const edits = new Map<string, string>();
  for (const { cell, value } of reply.data.cells) {
    const ref = cell.trim().toUpperCase();
    const place = parseRef(ref);
    const old = current.get(ref);
    if (!place || place.row > SHEET_LIMITS.rows || place.col > SHEET_LIMITS.cols) continue;
    if (old && (old.locked || (old.text && !mayChange) || old.text === value)) continue;
    if (value.startsWith("=") && !safeFormula(value)) continue;
    if (!value && !old?.text) continue;
    edits.set(ref, value);
  }
  return { ok: true, edits: [...edits].map(([cell, value]) => ({ cell, value })), message: reply.data.message, skipped: reply.data.cells.length - edits.size };
}
