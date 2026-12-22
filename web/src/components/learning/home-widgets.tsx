import Link from "next/link";
import { Megaphone } from "lucide-react";
import { Bar, Card, Stats, Tag, button, formatDateTime } from "@/components/learning/ui";
import type { Role } from "@/lib/auth/roles";
import { getAnalytics } from "@/lib/db/analytics";
import { listCourses, listEvents, listMySubmissions, listSubmissionsFor, teacherStudentIds } from "@/lib/db/classroom";
import { getLearning, listAttempts, listLessons } from "@/lib/db/learning";
import { listActivePlans } from "@/lib/db/payments";
import { getPeople, getSettings, listTickets } from "@/lib/db/platform";
import { canOpenLesson, getAccess } from "@/lib/learning/access";
import { percent } from "@/lib/learning/grading";

// The live part of the dashboard home for each role.

type User = { id: string; name: string; role: Role };

export async function Announcement() {
  const { announcement } = await getSettings();
  if (!announcement) return null;
  return <p className="flex items-start gap-3 rounded-2xl border border-highlight/40 bg-highlight/10 p-4 text-foreground"><Megaphone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning dark:text-highlight" />{announcement}</p>;
}

async function Upcoming({ user }: { user: User }) {
  const courses = await listCourses(user);
  const events = await listEvents(courses.map((course) => course._id), { upcoming: true, limit: 4 });
  return (
    <Card title="Coming up" action={<Link href="/dashboard/schedule" className="text-sm font-semibold text-primary hover:underline">Schedule</Link>}>
      {events.length === 0 ? <p className="text-muted-foreground">No classes or deadlines planned.</p> : <ul className="divide-y divide-border">{events.map((event) => <li key={event._id} className="py-2.5"><p className="flex items-center justify-between gap-3 font-medium">{event.title}<Tag tone={event.kind === "class" ? "blue" : "amber"}>{event.kind === "class" ? "Class" : "Deadline"}</Tag></p><p className="text-sm text-muted-foreground">{formatDateTime(event.at)}</p></li>)}</ul>}
    </Card>
  );
}

async function StudentHome({ user }: { user: User }) {
  const [lessons, learning, attempts, work, access] = await Promise.all([listLessons(), getLearning(user.id), listAttempts(user.id), listMySubmissions(user.id), getAccess(user)]);
  const done = new Set(learning.lessons.map((item) => item.id));
  // Carry on with the track the student used last.
  const last = [...learning.lessons].sort((a, b) => b.at.getTime() - a.at.getTime())[0];
  const track = last && lessons.find((lesson) => lesson.id === last.id)?.stepId.startsWith("ielts") ? "ielts" : "basic";
  const own = lessons.filter((lesson) => lesson.stepId.startsWith(track));
  const next = own.find((lesson) => !done.has(lesson.id) && canOpenLesson(access, lesson)) ?? lessons.find((lesson) => !done.has(lesson.id) && canOpenLesson(access, lesson));
  const value = percent(own.filter((lesson) => done.has(lesson.id)).length, own.length);
  const total = attempts.reduce((sum, item) => sum + item.total, 0);
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={next ? "Your next lesson" : "You've finished every open lesson"}>
          {next && <><p className="font-semibold">{next.title}</p><p lang="bn" className="text-sm text-muted-foreground">{next.titleBn}</p></>}
          <p className="mb-1.5 mt-4 flex justify-between text-sm font-medium"><span>{track === "basic" ? "Basic English" : "Path to IELTS"}</span><span className="tabular-nums">{value}%</span></p>
          <Bar value={value} label="Track progress" />
          <Link href={next ? `/dashboard/lessons/${next.id}` : "/dashboard/practice"} className={`${button} mt-5`}>{next ? "Start lesson" : "Go to practice"}</Link>
        </Card>
        <Upcoming user={user} />
      </div>
      <Stats items={[{ label: "Lessons finished", value: done.size, hint: `of ${lessons.length}` }, { label: "Practice average", value: total ? `${percent(attempts.reduce((sum, item) => sum + item.correct, 0), total)}%` : "–", hint: `${attempts.length} sets` }, { label: "Work reviewed", value: work.filter((item) => item.status === "reviewed").length, hint: `${work.filter((item) => item.status === "waiting").length} waiting` }, { label: "Words in review", value: Object.keys(learning.vocab).length }]} />
    </>
  );
}

async function TeacherHome({ user }: { user: User }) {
  const [waiting, students, courses] = await Promise.all([listSubmissionsFor(user, "waiting"), teacherStudentIds(user.id), listCourses(user)]);
  const people = await getPeople(waiting.slice(0, 5).map((item) => item.userId));
  return (
    <>
      <Stats items={[{ label: "Work waiting for you", value: waiting.length }, { label: "Students", value: students.length }, { label: "Active courses", value: courses.filter((course) => course.active).length }]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Review next" action={<Link href="/dashboard/submissions" className="text-sm font-semibold text-primary hover:underline">All submissions</Link>}>
          {waiting.length === 0 ? <p className="text-muted-foreground">Nothing is waiting for you.</p> : <ul className="divide-y divide-border">{waiting.slice(0, 5).map((item) => <li key={item._id} className="py-2.5"><Link href={`/dashboard/submissions/${item._id}`} className="font-medium text-primary hover:underline">{people.get(item.userId)?.name ?? "Student"}</Link><p className="text-sm text-muted-foreground">{item.title} · {formatDateTime(item.createdAt)}</p></li>)}</ul>}
        </Card>
        <Upcoming user={user} />
      </div>
    </>
  );
}

async function AdminHome() {
  const [data, plans, tickets] = await Promise.all([getAnalytics(), listActivePlans(), listTickets()]);
  const open = tickets.filter((ticket) => ticket.open).length;
  return (
    <>
      <Stats items={[{ label: "Students", value: data.students, hint: `${data.active} active in 14 days` }, { label: "Teachers", value: data.teachers }, { label: "Active plans", value: plans.length }, { label: "Work waiting for review", value: data.waiting }]} />
      {open > 0 && <Link href="/dashboard/help" className="block rounded-2xl border border-highlight/40 bg-highlight/10 p-4 font-semibold hover:underline">{open} support {open === 1 ? "message needs" : "messages need"} a reply</Link>}
    </>
  );
}

export function HomeWidgets({ user }: { user: User }) {
  if (user.role === "admin") return <AdminHome />;
  return user.role === "teacher" ? <TeacherHome user={user} /> : <StudentHome user={user} />;
}
