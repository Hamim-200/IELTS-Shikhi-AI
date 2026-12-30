import "server-only";
import { Binary, ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { newId } from "@/lib/db/platform";
import type { PublicRole } from "@/lib/auth/roles";
import type { SpeakingWritingReview } from "@/lib/ai/task-review";
import type { EventKind } from "@/lib/learning/types";

// Courses (a teacher with a group of students), the schedule, and work students send for review.

type Who = { id: string; role: string };

// ---------- Courses ----------

export type Course = { _id: string; title: string; description: string; track: "basic" | "ielts"; teacherId: string; studentIds: string[]; active: boolean; createdAt: Date };
const coursesCol = () => db.collection<Course>("courses");

/** Admin: all courses. Teacher: the ones they teach. Student: the ones they are in. */
export async function listCourses(user: Who) {
  const filter = user.role === "admin" ? {} : user.role === "teacher" ? { teacherId: user.id } : { studentIds: user.id, active: true };
  return coursesCol().find(filter).sort({ createdAt: -1 }).limit(300).toArray();
}
export async function getCourse(id: string) {
  return coursesCol().findOne({ _id: id });
}
export async function saveCourse(id: string | null, data: Omit<Course, "_id" | "createdAt">) {
  if (id) return (await coursesCol().updateOne({ _id: id }, { $set: data })).matchedCount === 1;
  await coursesCol().insertOne({ _id: newId(), ...data, createdAt: new Date() });
  return true;
}
export async function deleteCourse(id: string) {
  await eventsCol().deleteMany({ courseId: id });
  return (await coursesCol().deleteOne({ _id: id })).deletedCount === 1;
}

export type Member = { id: string; role: PublicRole; name: string; email: string; image: string | null; phone: string; institution: string; status: string; createdAt: Date };
/** Matches from the first letter: "n" finds names that start with N. From two letters on, also a later name or the start of the email. */
function searchFilter(search?: string) {
  if (!search) return {};
  const text = search.slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (search.length === 1) return { name: { $regex: `^${text}`, $options: "i" } };
  return { $or: [{ name: { $regex: `(^|\\s)${text}`, $options: "i" } }, { email: { $regex: `^${text}`, $options: "i" } }] };
}
/** Newest first, at most 500. `everyone` lifts that limit, for the admin's download. */
export async function listMembers(role: PublicRole | "all", options: { ids?: string[]; search?: string; approved?: boolean; everyone?: boolean } = {}): Promise<Member[]> {
  const filter: Record<string, unknown> = { role: role === "all" ? { $in: ["student", "teacher"] } : role };
  if (options.ids) filter._id = { $in: options.ids.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id)) };
  if (options.approved) filter.status = "approved";
  Object.assign(filter, searchFilter(options.search));
  const docs = await db.collection("user").find(filter).sort({ createdAt: -1 }).limit(options.everyone ? 0 : 500).toArray();
  return docs.map((doc) => ({
    id: doc._id.toHexString(),
    role: doc.role,
    name: doc.name ?? "",
    email: doc.email ?? "",
    image: doc.image ?? null,
    phone: doc.phone ?? "",
    institution: doc.institution ?? "",
    status: doc.status ?? "pending",
    createdAt: doc.createdAt,
  }));
}
/** How many students and teachers match a search. */
export async function countMembers(search: string): Promise<Record<PublicRole, number>> {
  const [student, teacher] = await Promise.all((["student", "teacher"] as const).map((role) => db.collection("user").countDocuments({ role, ...searchFilter(search) })));
  return { student, teacher };
}
/** The students a teacher may see: everyone in their courses. */
export async function teacherStudentIds(teacherId: string) {
  const courses = await coursesCol().find({ teacherId }).toArray();
  return [...new Set(courses.flatMap((course) => course.studentIds))];
}

// ---------- Schedule ----------

export type EventDoc = { _id: string; courseId: string; teacherId: string; title: string; kind: EventKind; at: Date; note: string };
const eventsCol = () => db.collection<EventDoc>("schedule_events");

export async function addEvent(event: Omit<EventDoc, "_id">) {
  await eventsCol().insertOne({ _id: newId(), ...event });
}
export async function deleteEvent(id: string, teacherId: string) {
  return (await eventsCol().deleteOne({ _id: id, teacherId })).deletedCount === 1;
}
export async function listEvents(courseIds: string[], options: { upcoming?: boolean; limit?: number } = {}) {
  if (!courseIds.length) return [];
  const filter: Record<string, unknown> = { courseId: { $in: courseIds } };
  if (options.upcoming) filter.at = { $gte: new Date(Date.now() - 3_600_000) };
  return eventsCol().find(filter).sort({ at: options.upcoming ? 1 : -1 }).limit(options.limit ?? 100).toArray();
}

// ---------- Submissions ----------

export type Feedback = { scores: { label: string; score: number }[]; comment: string; teacherId: string; teacherName: string; at: Date };
export type Submission = {
  _id: string;
  userId: string;
  setId: string;
  title: string;
  /** The task, kept with the work so it stays readable if the set changes. */
  task: string;
  skill: "writing" | "speaking";
  text: string;
  words: number;
  hasAudio: boolean;
  status: "waiting" | "reviewed";
  feedback: Feedback | null;
  aiReview: SpeakingWritingReview | null;
  createdAt: Date;
};
type AudioDoc = { _id: string; type: string; data: Binary };
const submissionsCol = () => db.collection<Submission>("submissions");
const audioCol = () => db.collection<AudioDoc>("submission_audio");

export async function createSubmission(
  data: Pick<Submission, "userId" | "setId" | "title" | "task" | "skill" | "text" | "words">,
  audio?: { type: string; data: Buffer } | null,
) {
  const _id = newId();
  if (audio) await audioCol().insertOne({ _id, type: audio.type, data: new Binary(audio.data) });
  await submissionsCol().insertOne({ _id, ...data, hasAudio: Boolean(audio), status: "waiting", feedback: null, aiReview: null, createdAt: new Date() });
  return _id;
}
export async function getSubmission(id: string) {
  return submissionsCol().findOne({ _id: id });
}
export async function getSubmissionAudio(id: string) {
  return audioCol().findOne({ _id: id });
}
export async function listMySubmissions(userId: string) {
  return submissionsCol().find({ userId }).sort({ createdAt: -1 }).limit(100).toArray();
}

/** Students who aren't in any active course. Every teacher can review their work, so nobody is left waiting. */
async function assignedElsewhere(teacherId: string) {
  const courses = await coursesCol().find({ active: true, teacherId: { $ne: teacherId } }).toArray();
  const own = new Set(await teacherStudentIds(teacherId));
  return [...new Set(courses.flatMap((course) => course.studentIds))].filter((id) => !own.has(id));
}
export async function listSubmissionsFor(user: Who, status: Submission["status"]) {
  const filter: Record<string, unknown> = { status };
  if (user.role === "teacher") filter.userId = { $nin: await assignedElsewhere(user.id) };
  return submissionsCol().find(filter).sort({ createdAt: status === "waiting" ? 1 : -1 }).limit(200).toArray();
}
export async function canReview(user: Who, submission: Submission) {
  if (user.role === "admin") return true;
  return user.role === "teacher" && !(await assignedElsewhere(user.id)).includes(submission.userId);
}
export async function listFeedbackBy(teacherId: string) {
  return submissionsCol().find({ "feedback.teacherId": teacherId }).sort({ "feedback.at": -1 }).limit(200).toArray();
}
export async function saveFeedback(id: string, feedback: Feedback) {
  return submissionsCol().findOneAndUpdate({ _id: id }, { $set: { feedback, status: "reviewed" } }, { returnDocument: "after" });
}
export async function saveAiReview(id: string, aiReview: SpeakingWritingReview) {
  await submissionsCol().updateOne({ _id: id }, { $set: { aiReview } });
}
