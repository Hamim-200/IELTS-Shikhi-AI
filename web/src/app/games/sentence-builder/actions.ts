"use server";

import { z } from "zod";
import { checkSentence, currentBuild, type BuildResult } from "@/lib/db/sentence-builds";
import { playerId } from "@/lib/games/access";
import { FLOORS } from "@/lib/games/sentence-builder/types";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";

// Server actions for Sentence Builder. The server checks the sentence and works out the XP.

const failed = (error: string): BuildResult => ({ ok: false, error });
const loggedOut = failed("Please log in with an approved account to play.");

const checkSchema = z.object({
  id: z.string().min(1).max(80),
  index: z.number().int().min(0).max(FLOORS - 1),
  placed: z.array(z.string().max(60)).max(20).nullable(),
});

/** Checks one sentence. null means the player got help. */
export async function checkSentenceAction(id: unknown, index: unknown, placed: unknown): Promise<BuildResult> {
  const userId = await playerId();
  if (!userId) return loggedOut;
  const parsed = checkSchema.safeParse({ id, index, placed });
  return parsed.success ? checkSentence(userId, parsed.data.id, parsed.data.index, parsed.data.placed) : failed("Something went wrong. Please reload the page.");
}

export async function nextBuildAction(level: unknown): Promise<BuildResult> {
  const userId = await playerId();
  if (!userId) return loggedOut;
  const parsed = z.enum(WORD_LEVELS).safeParse(level);
  const build = parsed.success ? await currentBuild(userId, parsed.data) : null;
  return build ? { ok: true, build } : failed("There are no sentences for this level yet.");
}
