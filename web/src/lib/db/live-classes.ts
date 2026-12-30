import "server-only";
import { getCourse, listCourses } from "@/lib/db/classroom";
import { db } from "@/lib/db/mongodb";
import { getPeople, newId } from "@/lib/db/platform";
import type { LiveClass } from "@/lib/live-classes/types";

// Live classes the admin plans: a teacher, a time, topics and a link (Zoom, Google Meet and so on).
// Nobody has to press "start": a class is live between startsAt and endsAt.

type Who = { id: string; role: string };

export type LiveClassDoc = {
  _id: string;
  title: string;
  topics: string;
  teacherId: string;
  /** Empty = all approved students. */
  courseId: string;
  startsAt: Date;
  endsAt: Date;
  link: string;
  passcode: string;
  note: string;
  /** Added after the class, if there is one. */
  recording: string;
  cancelled: boolean;
  createdAt: Date;
};
export type LiveClassData = Omit<LiveClassDoc, "_id" | "createdAt" | "cancelled">;
const classesCol = () => db.collection<LiveClassDoc>("live_classes");

/** Admin: every class. Teacher: the ones they teach. Student: the ones for everyone and for their courses. */
async function visibleTo(user: Who): Promise<Record<string, unknown>> {
  if (user.role === "admin") return {};
  if (user.role === "teacher") return { teacherId: user.id };
  return { courseId: { $in: ["", ...(await listCourses(user)).map((course) => course._id)] } };
}

async function toCards(docs: LiveClassDoc[]): Promise<LiveClass[]> {
  if (!docs.length) return [];
  const courseIds = [...new Set(docs.map((doc) => doc.courseId).filter(Boolean))];
  const [people, courses] = await Promise.all([getPeople(docs.map((doc) => doc.teacherId)), Promise.all(courseIds.map((id) => getCourse(id)))]);
  const titles = new Map(courses.flatMap((course) => (course ? [[course._id, course.title] as const] : [])));
  return docs.map((doc) => {
    const teacher = people.get(doc.teacherId);
    return {
      id: doc._id,
      title: doc.title,
      topics: doc.topics,
      teacher: { name: teacher?.name ?? "Teacher", image: teacher?.image ?? null },
      audience: doc.courseId ? (titles.get(doc.courseId) ?? "Deleted course") : "All students",
      startsAt: doc.startsAt.toISOString(),
      endsAt: doc.endsAt.toISOString(),
      // A cancelled class has nothing to join.
      link: doc.cancelled ? "" : doc.link,
      passcode: doc.cancelled ? "" : doc.passcode,
      note: doc.note,
      recording: doc.recording,
      cancelled: doc.cancelled,
    };
  });
}

/** Everything this person may see, newest first. */
export async function listLiveClasses(user: Who) {
  return toCards(await classesCol().find(await visibleTo(user)).sort({ startsAt: -1 }).limit(200).toArray());
}

/** Classes that are on now or start within a day, soonest first. For the "Live now" signs. */
export async function listSoonClasses(user: Who) {
  const now = Date.now();
  const filter = { ...(await visibleTo(user)), cancelled: false, endsAt: { $gt: new Date(now) }, startsAt: { $lt: new Date(now + 86_400_000) } };
  return toCards(await classesCol().find(filter).sort({ startsAt: 1 }).limit(20).toArray());
}

export async function getLiveClass(id: string) {
  return classesCol().findOne({ _id: id });
}

/** Another class of this teacher at the same time, if there is one. */
export async function findOverlap(teacherId: string, startsAt: Date, endsAt: Date, exceptId: string | null) {
  return classesCol().findOne({ teacherId, cancelled: false, startsAt: { $lt: endsAt }, endsAt: { $gt: startsAt }, ...(exceptId && { _id: { $ne: exceptId } }) });
}

export async function saveLiveClass(id: string | null, data: LiveClassData) {
  if (id) return (await classesCol().updateOne({ _id: id }, { $set: data })).matchedCount === 1;
  await classesCol().insertOne({ _id: newId(), ...data, cancelled: false, createdAt: new Date() });
  return true;
}
/** Returns the class if it could still be cancelled. */
export async function cancelLiveClass(id: string) {
  return classesCol().findOneAndUpdate({ _id: id, cancelled: false, endsAt: { $gt: new Date() } }, { $set: { cancelled: true } });
}
/** Only a class that is over or cancelled, so nobody loses one they are waiting for without being told. */
export async function deleteLiveClass(id: string) {
  return (await classesCol().deleteOne({ _id: id, $or: [{ cancelled: true }, { endsAt: { $lte: new Date() } }] })).deletedCount === 1;
}

/** The approved students a class is for. */
export async function classStudentIds(courseId: string) {
  const docs = await db.collection("user").find({ role: "student", status: "approved" }, { projection: { _id: 1 } }).toArray();
  const approved = docs.map((doc) => doc._id.toHexString());
  if (!courseId) return approved;
  const members = new Set((await getCourse(courseId))?.studentIds);
  return approved.filter((id) => members.has(id));
}
