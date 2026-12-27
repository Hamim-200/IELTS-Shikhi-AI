import "server-only";
import { ObjectId } from "mongodb";
import type { PublicRole, Role } from "@/lib/auth/roles";
import { getCourse, listCourses, teacherStudentIds } from "@/lib/db/classroom";
import { db } from "@/lib/db/mongodb";
import { newId, notify } from "@/lib/db/platform";

// Messages the admin and teachers write themselves. Each person gets one as a notification (see notify()),
// and one copy is kept here for the "Sent" list.
// The admin can write to students and teachers. A teacher can only write to students in their own courses.

type Sender = { id: string; name: string; role: Role };

export type SentMessage = {
  _id: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  title: string;
  body: string;
  /** Who got it, in words: "All students", a course, or names. */
  to: string;
  count: number;
  createdAt: Date;
};
const sentCol = () => db.collection<SentMessage>("sent_messages");

export type Recipient = { id: string; name: string; email: string; role: PublicRole };
export type RecipientGroup = { id: string; title: string; memberIds: string[] };

export type Audience = {
  roles: PublicRole[];
  to: "all" | "course" | "people";
  courseId: string;
  userIds: string[];
};

/** Everyone this sender may write to. Only approved accounts, because the others can't read messages. */
export async function listRecipients(sender: Sender): Promise<Recipient[]> {
  const filter: Record<string, unknown> = { status: "approved", role: { $in: ["student", "teacher"] } };
  if (sender.role !== "admin") {
    filter.role = "student";
    filter._id = { $in: (await teacherStudentIds(sender.id)).filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id)) };
  }
  const docs = await db.collection("user").find(filter).project({ name: 1, email: 1, role: 1 }).sort({ name: 1 }).toArray();
  return docs.map((doc) => ({ id: doc._id.toHexString(), name: String(doc.name ?? ""), email: String(doc.email ?? ""), role: doc.role as PublicRole }));
}

/** The courses this sender may write to. */
export async function listRecipientGroups(sender: Sender): Promise<RecipientGroup[]> {
  return (await listCourses(sender)).map((course) => ({ id: course._id, title: course.title, memberIds: [...course.studentIds, course.teacherId] }));
}

const everyone = (roles: PublicRole[], sender: Sender) =>
  sender.role === "teacher" ? "All my students" : roles.length === 2 ? "All students and teachers" : roles[0] === "student" ? "All students" : "All teachers";

/** Sends the message. Returns how many people got it: 0 when nobody matches. */
export async function sendMessage(sender: Sender, audience: Audience, message: { title: string; body: string }) {
  // Always starts from the people this sender may reach, so ids from the browser can't add anyone else.
  let people = (await listRecipients(sender)).filter((person) => audience.roles.includes(person.role));
  let to = everyone(audience.roles, sender);

  if (audience.to === "course") {
    const course = await getCourse(audience.courseId);
    if (!course || (sender.role !== "admin" && course.teacherId !== sender.id)) return 0;
    const members = new Set([...course.studentIds, course.teacherId]);
    people = people.filter((person) => members.has(person.id));
    to = course.title;
  } else if (audience.to === "people") {
    const chosen = new Set(audience.userIds);
    people = people.filter((person) => chosen.has(person.id));
    const others = people.length - 1;
    to = others > 0 ? `${people[0].name} and ${others} ${others === 1 ? "other" : "others"}` : (people[0]?.name ?? "");
  }
  if (!people.length) return 0;

  const from = sender.role === "admin" ? "Admin" : `${sender.name} (teacher)`;
  await notify(people.map((person) => person.id), { ...message, href: "", from });
  await sentCol().insertOne({ _id: newId(), senderId: sender.id, senderName: sender.name, senderRole: sender.role, ...message, to, count: people.length, createdAt: new Date() });
  return people.length;
}

/** Newest first. The admin also sees what teachers sent. */
export async function listSentMessages(sender: Sender) {
  return sentCol().find(sender.role === "admin" ? {} : { senderId: sender.id }).sort({ createdAt: -1 }).limit(50).toArray();
}
