"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addWords, deleteWord, updateWord } from "@/lib/db/guess-words";
import { reviewMaterials } from "@/lib/db/material-review";
import { addSentenceSets, deleteSentenceSet, updateSentenceSet } from "@/lib/db/sentence-sets";
import { createExercise, deleteExercise, updateExercise } from "@/lib/db/typing-exercises";
import { countOf, MATERIAL_GAMES, materialInfo, type MaterialGame } from "@/lib/games/materials";
import { actionUser } from "@/lib/learning/access";
import type { ActionResult } from "@/lib/learning/types";
import { sentenceSetListSchema, sentenceSetSchema } from "@/lib/validations/sentence-set";
import { exerciseFormSchema, toExerciseData } from "@/lib/validations/typing";
import { wordListSchema, wordSchemas } from "@/lib/validations/word-guess";

// Everything teachers and the admin do on the Game materials pages. Every action checks the role again on the server.
// What a teacher saves waits for the admin (see lib/db/material-review.ts).

type Manager = NonNullable<Awaited<ReturnType<typeof manager>>>;
const manager = () => actionUser(["teacher", "admin"]);
const failed = (error: string): ActionResult => ({ ok: false, error });
const denied = failed("Only approved teachers can do this.");
const notYours = failed("You can only change your own uploads.");
const wordGame = z.enum(["word-guess", "vocabulary-match"]);

function saved(message: string, user: Manager): ActionResult {
  revalidatePath("/dashboard", "layout");
  revalidatePath("/games", "layout");
  return { ok: true, message: `${message} ${user.role === "admin" ? "Students can use it now." : "The admin will check it before students see it."}` };
}
const problem = (error: z.ZodError) => failed(error.issues[0]?.message ?? "Please check the form.");

export async function saveExerciseAction(id: string | null, input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const parsed = exerciseFormSchema.safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  const data = toExerciseData(parsed.data);
  if (!id) await createExercise(data, user);
  else if (!(await updateExercise(String(id), data, user))) return notYours;
  return saved("Passage saved.", user);
}

export async function addWordsAction(game: string, input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const which = wordGame.safeParse(game);
  if (!which.success) return failed("Unknown game.");
  const parsed = wordListSchema(which.data).safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  const { added, skipped } = await addWords(which.data, parsed.data, user);
  const already = `Already added before: ${skipped.slice(0, 5).join(", ")}${skipped.length > 5 ? ` and ${skipped.length - 5} more` : ""}.`;
  if (!added) return failed(already);
  return saved(`${countOf(which.data, added)} saved.${skipped.length ? ` ${already}` : ""}`, user);
}

export async function updateWordAction(game: string, id: string, input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const which = wordGame.safeParse(game);
  if (!which.success) return failed("Unknown game.");
  const parsed = wordSchemas[which.data].safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  const result = await updateWord(which.data, String(id), parsed.data, user);
  if (result === "taken") return failed(`"${parsed.data.word}" was already added before.`);
  return result === "denied" ? notYours : saved("Word saved.", user);
}

export async function addSentenceSetsAction(input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const parsed = sentenceSetListSchema.safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  await addSentenceSets(parsed.data, user);
  return saved(`${countOf("sentence-builder", parsed.data.length)} saved.`, user);
}

export async function updateSentenceSetAction(id: string, input: unknown): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const parsed = sentenceSetSchema.safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  return (await updateSentenceSet(String(id), parsed.data, user)) ? saved("Sentence set saved.", user) : notYours;
}

const remove: Record<MaterialGame, (id: string, user: Manager) => Promise<boolean>> = {
  typing: deleteExercise,
  "word-guess": (id, user) => deleteWord("word-guess", id, user),
  "vocabulary-match": (id, user) => deleteWord("vocabulary-match", id, user),
  "sentence-builder": deleteSentenceSet,
};

export async function deleteMaterialAction(game: string, id: string): Promise<ActionResult> {
  const user = await manager();
  if (!user) return denied;
  const which = z.enum(MATERIAL_GAMES).safeParse(game);
  if (!which.success || !(await remove[which.data](String(id), user))) return notYours;
  revalidatePath("/dashboard", "layout");
  revalidatePath("/games", "layout");
  return { ok: true, message: "Deleted" };
}

const reviewSchema = z.object({
  game: z.enum(MATERIAL_GAMES),
  ids: z.union([z.literal("all"), z.array(z.string().max(40)).min(1).max(200)]),
  decision: z.enum(["approved", "returned"]),
  note: z.string().trim().max(300, "Use at most 300 characters for the note."),
  /** When the admin's page was made. */
  seenAt: z.coerce.date(),
});

/** Only the admin: approves uploads, or sends them back to the teacher. */
export async function reviewMaterialsAction(input: z.input<typeof reviewSchema>): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return failed("Only the admin can approve materials.");
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  const { game, ids, decision, note, seenAt } = parsed.data;
  const count = await reviewMaterials(game, ids, decision, note, seenAt);
  if (!count) return failed("This was changed or already checked. Reload the page to see the latest version.");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/games", "layout");
  return { ok: true, message: decision === "approved" ? `${countOf(game, count)} approved for ${materialInfo[game].title}. Students can use ${count === 1 ? "it" : "them"} now.` : "Sent back to the teacher" };
}
