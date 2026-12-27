"use server";

import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { currentLesson, spellWord, type LessonResult } from "@/lib/db/word-lessons";
import { canPlay } from "@/lib/games/access";
import { LESSON_WORDS, WORD_LEVELS } from "@/lib/games/word-guess/types";

// Server actions for Word Guess. The server checks the writing and works out the XP.

const failed = (error: string): LessonResult => ({ ok: false, error });
const loggedOut = failed("Please log in with an approved account to play.");

async function player() {
  const session = await getSession();
  return session && canPlay(session.user) ? session.user.id : null;
}

/** Checks one written word. An empty word means "show me". */
export async function spellAction(id: unknown, index: unknown, typed: unknown): Promise<LessonResult> {
  const userId = await player();
  if (!userId) return loggedOut;
  const parsed = z
    .object({ id: z.string().min(1).max(80), index: z.number().int().min(0).max(LESSON_WORDS - 1), typed: z.string().trim().toLowerCase().max(40) })
    .safeParse({ id, index, typed });
  return parsed.success ? spellWord(userId, parsed.data.id, parsed.data.index, parsed.data.typed) : failed("Use English letters only.");
}

export async function nextLessonAction(level: unknown): Promise<LessonResult> {
  const userId = await player();
  if (!userId) return loggedOut;
  const parsed = z.enum(WORD_LEVELS).safeParse(level);
  const lesson = parsed.success ? await currentLesson(userId, parsed.data) : null;
  return lesson ? { ok: true, lesson } : failed("There are no words for this level yet.");
}
