"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { addWords, deleteWord, updateWord } from "@/lib/db/guess-words";
import { canManageContent } from "@/lib/games/access";
import type { ActionResult } from "@/lib/learning/types";
import { wordListSchema, wordSchema } from "@/lib/validations/word-guess";

// Teacher and admin actions for the Word Guess words. Every action checks the role again on the server.

const denied: ActionResult = { ok: false, error: "Only approved teachers can add words." };

async function manager() {
  const session = await getSession();
  return session && canManageContent(session.user) ? { id: session.user.id, name: session.user.name, role: String(session.user.role) } : null;
}

export async function addWordsAction(input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const parsed = wordListSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the words." };
  const { added, skipped } = await addWords(parsed.data, { id: user.id, name: user.name });
  const already = `Already in the game: ${skipped.slice(0, 5).join(", ")}${skipped.length > 5 ? ` and ${skipped.length - 5} more` : ""}.`;
  if (!added) return { ok: false, error: already };
  revalidatePath("/dashboard/word-content");
  return { ok: true, message: `${added} ${added === 1 ? "word" : "words"} added. ${skipped.length ? already : "Students can get them now."}` };
}

export async function updateWordAction(id: string, input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const parsed = wordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the word." };
  const result = await updateWord(String(id), parsed.data, user);
  if (result === "taken") return { ok: false, error: `"${parsed.data.word}" is already in the game.` };
  if (result === "denied") return { ok: false, error: "You can only edit your own words." };
  revalidatePath("/dashboard/word-content");
  return { ok: true, message: "Word updated" };
}

export async function deleteWordAction(id: string): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  if (!(await deleteWord(String(id), user))) return { ok: false, error: "You can only delete your own words." };
  revalidatePath("/dashboard/word-content");
  return { ok: true, message: "Word deleted" };
}
