"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { formatDateTime } from "@/components/learning/ui";
import { getCourse, listMembers } from "@/lib/db/classroom";
import { cancelLiveClass, classStudentIds, deleteLiveClass, findOverlap, getLiveClass, saveLiveClass } from "@/lib/db/live-classes";
import { notify } from "@/lib/db/platform";
import { actionUser } from "@/lib/learning/access";
import { dhakaDate } from "@/lib/learning/dhaka-time";
import type { ActionResult } from "@/lib/learning/types";
import { LIVE_CLASSES_PATH } from "@/lib/live-classes/types";

// Only the admin plans live classes. The teacher and the students hear about it in the bell.

const denied: ActionResult = { ok: false, error: "Only the admin can do this." };
const missing: ActionResult = { ok: false, error: "We couldn't find this class." };
const refresh = () => revalidatePath("/dashboard", "layout");
const text = (max: number) => z.string().trim().max(max, `Use at most ${max} characters.`).default("");
const secureLink = (message: string) => z.url({ protocol: /^https$/, hostname: z.regexes.domain, error: message }).max(1000);

const classSchema = z.object({
  title: z.string().trim().min(3, "Add a title.").max(120),
  topics: z.string().trim().min(3, "Write what the class is about.").max(1000),
  teacherId: z.string().min(1, "Choose a teacher."),
  courseId: z.string().max(60).default(""),
  startsAt: z.string(),
  minutes: z.coerce.number().int().min(10, "Choose how long the class is.").max(600),
  link: secureLink("Paste the full class link. It starts with https://"),
  passcode: text(60),
  note: text(500),
  recording: z.union([z.literal(""), secureLink("Paste the full recording link. It starts with https://")]).default(""),
});

export async function saveLiveClassAction(rawId: string | null, data: FormData): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const id = rawId ? String(rawId) : null;
  const parsed = classSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const { minutes, startsAt: typed, ...rest } = parsed.data;

  const old = id ? await getLiveClass(id) : null;
  if (id && !old) return missing;
  if (old?.cancelled) return { ok: false, error: "This class was cancelled. Plan a new one instead." };

  const startsAt = dhakaDate(typed);
  if (!startsAt) return { ok: false, error: "Choose a date and time." };
  const endsAt = new Date(startsAt.getTime() + minutes * 60_000);
  const moved = old?.startsAt.getTime() !== startsAt.getTime();
  if (moved && startsAt.getTime() < Date.now() - 5 * 60_000) return { ok: false, error: "This time has already passed. Choose a later one." };

  const [[teacher], course] = await Promise.all([listMembers("teacher", { ids: [rest.teacherId], approved: true }), rest.courseId ? getCourse(rest.courseId) : null]);
  if (!teacher) return { ok: false, error: "Choose an approved teacher." };
  if (rest.courseId && !course) return { ok: false, error: "We couldn't find this course." };
  const overlap = await findOverlap(teacher.id, startsAt, endsAt, id);
  if (overlap) return { ok: false, error: `${teacher.name} already teaches "${overlap.title}" at that time (${formatDateTime(overlap.startsAt)}).` };

  // Who had it before, to tell people only what is new for them.
  const before = old ? await classStudentIds(old.courseId) : [];
  if (!(await saveLiveClass(id, { ...rest, startsAt, endsAt }))) return missing;

  if (endsAt.getTime() > Date.now()) {
    const after = await classStudentIds(rest.courseId);
    const had = new Set(before);
    const has = new Set(after);
    const when = formatDateTime(startsAt);
    const send = (ids: string[], title: string, body: string) => notify(ids, { title, body, href: LIVE_CLASSES_PATH });
    const changed = old && (moved || old.endsAt.getTime() !== endsAt.getTime() || old.link !== rest.link || old.passcode !== rest.passcode || old.teacherId !== teacher.id);

    await send(after.filter((student) => !had.has(student)), "New live class", `${rest.title}, ${when}, with ${teacher.name}`);
    await send(before.filter((student) => !has.has(student)), "A live class is no longer for you", old?.title ?? "");
    if (changed) await send(after.filter((student) => had.has(student)), "A live class changed", `${rest.title} is on ${when}, with ${teacher.name}. Open Live classes for the link.`);

    if (old?.teacherId !== teacher.id) {
      await send([teacher.id], "You have a live class to teach", `${rest.title}, ${when}`);
      if (old) await send([old.teacherId], "You no longer teach this live class", old.title);
    } else if (changed) await send([teacher.id], "Your live class changed", `${rest.title}, ${when}`);
  }
  refresh();
  return { ok: true, message: old ? "Live class saved" : "Live class planned. Everyone was told in their notifications." };
}

export async function cancelLiveClassAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const item = await cancelLiveClass(String(id));
  if (!item) return { ok: false, error: "This class is over or already cancelled." };
  await notify([item.teacherId, ...(await classStudentIds(item.courseId))], { title: "Live class cancelled", body: `${item.title}, ${formatDateTime(item.startsAt)}`, href: LIVE_CLASSES_PATH });
  refresh();
  return { ok: true, message: "Class cancelled. The teacher and students were told." };
}

export async function deleteLiveClassAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  if (!(await deleteLiveClass(String(id)))) return { ok: false, error: "Cancel this class first." };
  refresh();
  return { ok: true, message: "Class deleted" };
}
