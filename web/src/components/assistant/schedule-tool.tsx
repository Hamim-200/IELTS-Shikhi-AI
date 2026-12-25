"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { CalendarPlus, Sparkles, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { planScheduleAction, saveScheduleAction, type PlanItem } from "@/app/dashboard/assistant-actions";
import { Card, Empty, button, inputBox } from "@/components/learning/ui";
import { EVENT_KINDS, eventKinds, type EventKind } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

export type CourseOption = { id: string; title: string; students: number };
export type TakenTime = { courseId: string; title: string; at: number };
type Row = PlanItem & { key: number };

const examples = ["Reading mock test next Friday at 7 pm", "আগামী সপ্তাহে শনি ও সোমবার সন্ধ্যা ৭টায় speaking class", "Essay deadline this Thursday, 11 pm. Topic: online learning"];

/** Something else within an hour, for the same course. */
function clash(row: Row, rows: Row[], taken: TakenTime[]) {
  const at = Date.parse(`${row.date}T${row.time}:00+06:00`);
  const near = (other: number) => Math.abs(other - at) < 3_600_000;
  return (
    taken.find((event) => event.courseId === row.courseId && near(event.at))?.title ??
    rows.find((other) => other.key !== row.key && other.courseId === row.courseId && near(Date.parse(`${other.date}T${other.time}:00+06:00`)))?.title
  );
}

export function ScheduleTool({ courses, taken }: { courses: CourseOption[]; taken: TakenTime[] }) {
  const [request, setRequest] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState("");
  const [planning, startPlan] = useTransition();
  const [saving, startSave] = useTransition();
  const router = useRouter();

  if (!courses.length) return <Empty>The admin hasn&apos;t given you a course yet. After that, you can plan its classes and exams here.</Empty>;

  function plan() {
    startPlan(async () => {
      const reply = await planScheduleAction(request).catch(() => ({ ok: false as const, error: "Couldn't reach the AI. Please try again." }));
      if (!reply.ok) {
        toast.error(reply.error);
        return;
      }
      setRows(reply.items.map((item, key) => ({ ...item, key })));
      setMessage(reply.message);
    });
  }
  function save() {
    startSave(async () => {
      const reply = await saveScheduleAction(rows.map(({ courseId, title, kind, date, time, note }) => ({ courseId, title, kind, date, time, note }))).catch(() => ({ ok: false as const, error: "Couldn't save. Check your schedule page before you try again." }));
      if (!reply.ok) {
        toast.error(reply.error);
        return;
      }
      toast.success(reply.message);
      setRows([]);
      setMessage("");
      setRequest("");
      router.refresh();
    });
  }
  const change = (key: number, part: Partial<PlanItem>) => setRows((list) => list.map((row) => (row.key === key ? { ...row, ...part } : row)));
  const people = courses.filter((course) => rows.some((row) => row.courseId === course.id)).reduce((sum, course) => sum + course.students, 0);

  return (
    <div className="space-y-6">
      <Card title="What do you want to plan?">
        <textarea aria-label="What do you want to plan?" rows={3} maxLength={1500} value={request} onChange={(event) => setRequest(event.target.value)} placeholder="Write it as you would say it, in Bangla or English." className={inputBox} />
        <ul className="mt-3 flex flex-wrap gap-2">
          {examples.map((item) => <li key={item}><button type="button" onClick={() => setRequest(item)} className="rounded-full border border-border px-3 py-1.5 text-left text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground">{item}</button></li>)}
        </ul>
        <button type="button" onClick={plan} disabled={planning || request.trim().length < 5} className={cn(button, "mt-4")}><Sparkles aria-hidden="true" className={cn("size-4", planning && "animate-spin")} />{planning ? "Planning…" : "Make a plan"}</button>
      </Card>

      <div role="status">{message && <p className="rounded-2xl border border-highlight/40 bg-highlight/10 p-4">{message}</p>}</div>

      {rows.length > 0 && (
        <Card title="Check the plan">
          <ul className="space-y-4">
            <AnimatePresence initial={false}>
              {rows.map((row) => {
                const other = clash(row, rows, taken);
                return (
                  <motion.li key={row.key} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl border border-border p-4">
                    <div className="grid gap-3 sm:grid-cols-6">
                      <label className="text-sm font-semibold sm:col-span-4">Title<input value={row.title} maxLength={120} onChange={(event) => change(row.key, { title: event.target.value })} className={`${inputBox} mt-1.5 font-normal`} /></label>
                      <label className="text-sm font-semibold sm:col-span-2">Type<select value={row.kind} onChange={(event) => change(row.key, { kind: event.target.value as EventKind })} className={`${inputBox} mt-1.5 font-normal`}>{EVENT_KINDS.map((kind) => <option key={kind} value={kind}>{eventKinds[kind].label}</option>)}</select></label>
                      <label className="text-sm font-semibold sm:col-span-2">Course<select value={row.courseId} onChange={(event) => change(row.key, { courseId: event.target.value })} className={`${inputBox} mt-1.5 font-normal`}>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
                      <label className="text-sm font-semibold sm:col-span-2">Date<input type="date" value={row.date} onChange={(event) => change(row.key, { date: event.target.value })} className={`${inputBox} mt-1.5 font-normal`} /></label>
                      <label className="text-sm font-semibold sm:col-span-2">Time<input type="time" value={row.time} onChange={(event) => change(row.key, { time: event.target.value })} className={`${inputBox} mt-1.5 font-normal`} /></label>
                      <label className="text-sm font-semibold sm:col-span-6">Note<input value={row.note} maxLength={500} onChange={(event) => change(row.key, { note: event.target.value })} className={`${inputBox} mt-1.5 font-normal`} /></label>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="flex items-center gap-1.5 text-sm font-medium text-warning dark:text-highlight">{other && <><TriangleAlert aria-hidden="true" className="size-4" />Less than an hour from &quot;{other}&quot;</>}</p>
                      <button type="button" onClick={() => setRows((list) => list.filter((item) => item.key !== row.key))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-destructive hover:underline"><Trash2 aria-hidden="true" className="size-4" />Remove</button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} disabled={saving} className={button}><CalendarPlus aria-hidden="true" className="size-4" />{saving ? "Adding…" : "Add to the schedule"}</button>
            <p className="text-sm text-muted-foreground">{people === 1 ? "1 student gets" : `${people} students get`} a notification. Times are in Bangladesh time.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
