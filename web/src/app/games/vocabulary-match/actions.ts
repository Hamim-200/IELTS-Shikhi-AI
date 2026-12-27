"use server";

import { z } from "zod";
import { currentSet, finishRound, type MatchResult } from "@/lib/db/match-sets";
import { playerId } from "@/lib/games/access";
import { MAX_TRIES, ROUNDS, SET_WORDS } from "@/lib/games/vocab-match/types";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";

// Server actions for Vocabulary Match. The server checks the tries and works out the XP.

const failed = (error: string): MatchResult => ({ ok: false, error });
const loggedOut = failed("Please log in with an approved account to play.");

const word = z.number().int().min(0).max(SET_WORDS - 1);
const roundSchema = z.object({
  id: z.string().min(1).max(80),
  round: z.number().int().min(0).max(ROUNDS.length - 1),
  tries: z.array(z.object({ left: word, right: word.nullable() })).max(MAX_TRIES),
});

export async function finishRoundAction(id: unknown, round: unknown, tries: unknown): Promise<MatchResult> {
  const userId = await playerId();
  if (!userId) return loggedOut;
  const parsed = roundSchema.safeParse({ id, round, tries });
  return parsed.success ? finishRound(userId, parsed.data.id, parsed.data.round, parsed.data.tries) : failed("Something went wrong. Please reload the page.");
}

export async function nextSetAction(level: unknown): Promise<MatchResult> {
  const userId = await playerId();
  if (!userId) return loggedOut;
  const parsed = z.enum(WORD_LEVELS).safeParse(level);
  const set = parsed.success ? await currentSet(userId, parsed.data) : null;
  return set ? { ok: true, set } : failed("There are not enough words for this level yet.");
}
