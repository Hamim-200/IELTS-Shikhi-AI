"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { createExercise, deleteExercise, setExerciseStatus, updateExercise } from "@/lib/db/typing-exercises";
import { canManageContent } from "@/lib/games/access";
import { exerciseFormSchema, toExerciseData } from "@/lib/validations/typing";

// Teacher and admin actions for typing exercises. Every action checks the role again on the server.

type Result = { ok: true; id?: string } | { ok: false; error: string };

async function manager() {
  const session = await getSession();
  return session && canManageContent(session.user) ? session.user : null;
}

function refresh() {
  revalidatePath("/dashboard/typing-content");
  revalidatePath("/dashboard/games", "layout");
}

export async function saveExerciseAction(id: string | null, input: unknown): Promise<Result> {
  const user = await manager();
  if (!user) return { ok: false, error: "Only approved teachers can upload typing exercises." };
  const parsed = exerciseFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const data = toExerciseData(parsed.data);

  if (id) {
    const ok = await updateExercise(id, data, { id: user.id, role: String(user.role) });
    if (!ok) return { ok: false, error: "You can only edit your own exercises." };
    refresh();
    return { ok: true, id };
  }
  const newId = await createExercise(data, { id: user.id, name: user.name });
  refresh();
  return { ok: true, id: newId };
}

export async function setExerciseStatusAction(id: string, status: "draft" | "published"): Promise<Result> {
  const user = await manager();
  if (!user || (status !== "draft" && status !== "published")) return { ok: false, error: "Not allowed." };
  const ok = await setExerciseStatus(id, status, { id: user.id, role: String(user.role) });
  if (!ok) return { ok: false, error: "You can only change your own exercises." };
  refresh();
  return { ok: true };
}

export async function deleteExerciseAction(id: string): Promise<Result> {
  const user = await manager();
  if (!user) return { ok: false, error: "Not allowed." };
  const ok = await deleteExercise(id, { id: user.id, role: String(user.role) });
  if (!ok) return { ok: false, error: "You can only delete your own exercises." };
  refresh();
  return { ok: true };
}
