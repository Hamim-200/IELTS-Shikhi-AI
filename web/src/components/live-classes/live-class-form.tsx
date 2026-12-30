import { saveLiveClassAction } from "@/app/dashboard/live-classes/actions";
import { ActionForm } from "@/components/learning/action-form";
import { Card, inputBox } from "@/components/learning/ui";
import type { Course, Member } from "@/lib/db/classroom";
import type { LiveClassDoc } from "@/lib/db/live-classes";
import { localValue } from "@/lib/learning/dhaka-time";
import { CLASS_MINUTES, LIVE_CLASSES_PATH } from "@/lib/live-classes/types";

const box = `${inputBox} mt-1.5 font-normal`;
const label = "block text-sm font-semibold text-foreground";
const hint = "block font-normal text-muted-foreground";

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} ${hours === 1 ? "hour" : "hours"}`, rest && `${rest} minutes`].filter(Boolean).join(" ");
}

/** The admin plans or changes a live class here. */
export function LiveClassForm({ item, teachers, courses }: { item?: LiveClassDoc; teachers: Member[]; courses: Course[] }) {
  const minutes = item ? Math.round((item.endsAt.getTime() - item.startsAt.getTime()) / 60_000) : 60;
  return (
    <Card>
      <ActionForm action={saveLiveClassAction.bind(null, item?._id ?? null)} submit={item ? "Save changes" : "Plan class and tell everyone"} next={LIVE_CLASSES_PATH} reset={!item}>
        <label className={label}>Title<input name="title" required minLength={3} maxLength={120} placeholder="IELTS Writing Task 2" defaultValue={item?.title} className={box} /></label>
        <label className={label}>Topics<textarea name="topics" required minLength={3} rows={3} maxLength={1000} placeholder="What the class covers, one topic per line" defaultValue={item?.topics} className={box} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Teacher<select name="teacherId" required defaultValue={item?.teacherId ?? ""} className={box}><option value="">Choose a teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} ({teacher.email})</option>)}</select></label>
          <label className={label}>Who it is for<select name="courseId" defaultValue={item?.courseId ?? ""} className={box}><option value="">All students</option>{courses.map((course) => <option key={course._id} value={course._id}>Course: {course.title}</option>)}</select></label>
          <label className={label}>Date and time (Bangladesh)<input type="datetime-local" name="startsAt" required defaultValue={localValue(item?.startsAt)} className={box} /></label>
          <label className={label}>How long<select name="minutes" defaultValue={minutes} className={box}>{[...new Set([...CLASS_MINUTES, minutes])].sort((a, b) => a - b).map((value) => <option key={value} value={value}>{duration(value)}</option>)}</select></label>
          <label className={label}>Class link<input name="link" type="url" required maxLength={1000} placeholder="https://meet.google.com/…" defaultValue={item?.link} className={box} /></label>
          <label className={label}>Passcode (optional)<input name="passcode" maxLength={60} autoComplete="off" defaultValue={item?.passcode} className={box} /></label>
        </div>
        <label className={label}>Note (optional)<span className={hint}>For example what to bring or read before the class.</span><textarea name="note" rows={2} maxLength={500} defaultValue={item?.note} className={box} /></label>
        {item && <label className={label}>Recording link (optional)<span className={hint}>Add it after the class, so students can watch it again.</span><input name="recording" type="url" maxLength={1000} placeholder="https://" defaultValue={item.recording} className={box} /></label>}
      </ActionForm>
    </Card>
  );
}
