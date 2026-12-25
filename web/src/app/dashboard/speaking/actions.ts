"use server";

import { revalidatePath } from "next/cache";
import { getTest, getTopic } from "@/content/learning/speaking";
import { deleteSession, finishTalk, getSession, startSession } from "@/lib/db/speaking";
import { recordSpeaking } from "@/lib/db/typing-progress";
import { actionUser, getAccess } from "@/lib/learning/access";
import type { ActionResult } from "@/lib/learning/types";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { canTalk, canTest } from "@/lib/speaking/request";

// Starting, finishing and deleting talks and speaking tests. The recordings go to /api/speaking.

const signIn = { ok: false as const, error: "Please log in again." };

export async function startSpeakingAction(kind: "friend" | "test", topicId: string): Promise<ActionResult> {
  const user = await actionUser(["student", "teacher", "admin"]);
  if (!user) return signIn;
  const access = await getAccess(user);
  const item = kind === "test" ? getTest(String(topicId)) : getTopic(String(topicId));
  if (!item) return { ok: false, error: "This isn't available any more." };
  if (!(kind === "test" ? canTest : canTalk)(access, item)) return { ok: false, error: "This is part of a paid plan." };
  if (!(await checkRateLimit(`speaking-start-${user.id}`, 20, 3_600_000))) return { ok: false, error: "You've started many talks and tests this hour. Please try again later." };
  return { ok: true, id: await startSession({ userId: user.id, kind: kind === "test" ? "test" : "friend", topicId: item.id, title: item.title }) };
}

/** Ends a talk and gives XP when the learner really spoke. */
export async function finishTalkAction(sessionId: string): Promise<ActionResult> {
  const user = await actionUser(["student", "teacher", "admin"]);
  if (!user) return signIn;
  const session = await getSession(String(sessionId), user.id);
  if (!session || session.kind !== "friend") return { ok: false, error: "We couldn't find this talk." };
  if (!session.turns.length) return { ok: false, error: "Say something first, then finish the talk." };
  if ((await finishTalk(session._id, user.id)) && user.role === "student" && session.turns.length >= 3) {
    await recordSpeaking(user.id, { id: `talk-${session.topicId}`, title: session.title }, { label: "Talked with Buddy", xp: 20 });
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, id: session._id };
}

export async function deleteSpeakingAction(sessionId: string): Promise<ActionResult> {
  const user = await actionUser(["student", "teacher", "admin"]);
  if (!user) return signIn;
  if (!(await deleteSession(String(sessionId), user.id))) return { ok: false, error: "We couldn't find this report." };
  revalidatePath("/dashboard/speaking", "layout");
  return { ok: true, message: "Deleted" };
}
