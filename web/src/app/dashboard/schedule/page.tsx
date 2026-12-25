import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { addEventAction, deleteEventAction } from "@/app/dashboard/manage-actions";
import { ActionButton, ActionForm } from "@/components/learning/action-form";
import { Card, Empty, Heading, Page, Tag, buttonOutline, formatDateTime, inputBox } from "@/components/learning/ui";
import { listCourses, listEvents, type EventDoc } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";
import { EVENT_KINDS, eventKinds } from "@/lib/learning/types";

export const metadata: Metadata = { title: "Schedule", robots: { index: false, follow: false } };

export default async function SchedulePage() {
  const user = await requireRole(["student", "teacher"], "/dashboard/schedule");
  const courses = await listCourses(user);
  const events = await listEvents(courses.map((course) => course._id));
  const titles = new Map(courses.map((course) => [course._id, course.title]));
  const now = new Date();
  const coming = events.filter((event) => event.at >= now).reverse();
  const past = events.filter((event) => event.at < now).slice(0, 10);
  const teacher = user.role === "teacher";
  const row = (event: EventDoc) => (
    <li key={event._id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{event.title}</p>
        <p className="text-sm text-muted-foreground">{formatDateTime(event.at)} · {titles.get(event.courseId)}</p>
        {event.note && <p className="mt-1 whitespace-pre-line text-sm">{event.note}</p>}
      </div>
      <Tag tone={eventKinds[event.kind].tone}>{eventKinds[event.kind].label}</Tag>
      {teacher && <ActionButton danger action={deleteEventAction.bind(null, event._id)} confirm={{ title: "Remove this?", text: `"${event.title}" will disappear for your students too.`, label: "Remove" }}>Remove</ActionButton>}
    </li>
  );
  return (
    <Page narrow>
      <Heading title="Classes, exams and deadlines" text="Times are in Bangladesh time.">
        {teacher && courses.length > 0 && <Link href="/dashboard/assistant?tool=schedule" className={buttonOutline}><Sparkles aria-hidden="true" className="size-4" />Plan with AI</Link>}
      </Heading>
      {teacher && courses.length > 0 && (
        <Card title="Add to the schedule">
          <ActionForm action={addEventAction} submit="Add" reset>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Course<select name="courseId" required className={`${inputBox} mt-1.5`}>{courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}</select></label>
              <label className="text-sm font-semibold">Type<select name="kind" className={`${inputBox} mt-1.5`}>{EVENT_KINDS.map((kind) => <option key={kind} value={kind}>{eventKinds[kind].label}</option>)}</select></label>
              <label className="text-sm font-semibold">Title<input name="title" required minLength={3} maxLength={120} className={`${inputBox} mt-1.5`} /></label>
              <label className="text-sm font-semibold">Date and time<input type="datetime-local" name="at" required className={`${inputBox} mt-1.5`} /></label>
            </div>
            <label className="block text-sm font-semibold">Note (room, link or homework)<textarea name="note" rows={2} maxLength={500} className={`${inputBox} mt-1.5`} /></label>
          </ActionForm>
        </Card>
      )}
      {courses.length === 0 && <Empty>{teacher ? "The admin hasn't given you a course yet." : "You're not in a course yet. You can use all lessons and practice without one."}</Empty>}
      {coming.length > 0 && <section><h2 className="mb-3 font-heading text-lg font-bold">Coming up</h2><ul className="space-y-3">{coming.map(row)}</ul></section>}
      {courses.length > 0 && coming.length === 0 && <Empty>Nothing is planned yet.</Empty>}
      {past.length > 0 && <section><h2 className="mb-3 font-heading text-lg font-bold">Past</h2><ul className="space-y-3 opacity-70">{past.map(row)}</ul></section>}
    </Page>
  );
}
