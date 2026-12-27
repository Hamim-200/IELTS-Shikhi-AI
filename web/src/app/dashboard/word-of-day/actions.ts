"use server";

import { revalidatePath } from "next/cache";
import { deleteDailyWord, saveDailyWord, showDailyWordToday } from "@/lib/db/daily-words";
import { actionUser } from "@/lib/learning/access";
import type { ActionResult } from "@/lib/learning/types";
import { dailyWordSchema } from "@/lib/validations/daily-word";

// The admin's word of the day actions. Every action checks the role again on the server.

const failed = (error: string): ActionResult => ({ ok: false, error });
const denied = failed("Only the admin can do this.");
const missing = failed("This word isn't there any more. Please reload the page.");

function done(message: string): ActionResult {
  revalidatePath("/dashboard/word-of-day", "layout");
  return { ok: true, message };
}

export async function saveDailyWordAction(id: string | null, data: FormData): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  const parsed = dailyWordSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Please check the form.");
  const result = await saveDailyWord(id === null ? null : String(id), parsed.data);
  if (result === "exists") return failed(`"${parsed.data.word}" is already in the list.`);
  if (result === "missing") return missing;
  return done(id === null ? `"${parsed.data.word}" added` : "Changes saved");
}

export async function deleteDailyWordAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  return (await deleteDailyWord(String(id))) ? done("Word deleted") : missing;
}

export async function showTodayAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  return (await showDailyWordToday(String(id))) ? done("This is today's word now") : missing;
}
