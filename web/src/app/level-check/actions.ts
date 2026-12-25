"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { getLevel, saveLevel } from "@/lib/db/level-check";
import { nextStep } from "@/lib/level-check/check";
import type { CheckHistory, CheckQuestion, CheckResult } from "@/lib/level-check/types";

const historySchema = z.object({
  set: z.enum(["a", "b"]),
  rounds: z.array(z.record(z.string().max(12), z.string().max(120))).max(4),
});

type Step = { ok: true; done: false; questions: CheckQuestion[] } | { ok: true; done: true; result: CheckResult; saved: boolean } | { ok: false };

/** Sends the next questions, or the result. Open to everyone. Signed-in people get their level saved. */
export async function levelCheckAction(history: CheckHistory): Promise<Step> {
  const input = historySchema.safeParse(history);
  if (!input.success) return { ok: false };
  const step = nextStep(input.data);
  if (!step.done) return { ok: true, ...step };
  const session = await getSession();
  if (session) {
    await saveLevel(session.user.id, step.result);
    revalidatePath("/dashboard", "layout");
  }
  return { ok: true, ...step, saved: Boolean(session) };
}

/** Keeps the result of someone who took the check before registering. Never replaces a saved level. */
export async function keepLevelAction(history: CheckHistory) {
  const input = historySchema.safeParse(history);
  const session = await getSession();
  if (!input.success || !session) return false;
  const step = nextStep(input.data);
  if (!step.done || (await getLevel(session.user.id))) return false;
  await saveLevel(session.user.id, step.result);
  revalidatePath("/dashboard", "layout");
  return true;
}
