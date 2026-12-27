"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { PUBLIC_ROLES } from "@/lib/auth/roles";
import { sendMessage } from "@/lib/db/messages";
import { actionUser } from "@/lib/learning/access";
import type { ActionResult } from "@/lib/learning/types";

const schema = z.object({
  title: z.string().trim().min(3, "The title needs at least 3 characters.").max(120, "Use at most 120 characters for the title."),
  body: z.string().trim().min(3, "Write a message.").max(1000, "Use at most 1000 characters for the message."),
  roles: z.array(z.enum(PUBLIC_ROLES)).min(1, "Choose who gets the message."),
  to: z.enum(["all", "course", "people"], "Choose who gets the message."),
  courseId: z.string().default(""),
  userIds: z.array(z.string()).max(5000).default([]),
});
export type MessageInput = z.input<typeof schema>;

/** The admin writes to students, teachers or both. Teachers write to their own students. */
export async function sendMessageAction(input: MessageInput): Promise<ActionResult> {
  const user = await actionUser(["teacher", "admin"]);
  if (!user) return { ok: false, error: "You're not allowed to do this." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  if (!(await checkRateLimit(`message:${user.id}`, 30, 3_600_000))) return { ok: false, error: "You've sent a lot of notifications this hour. Please try again later." };

  const { title, body, ...audience } = parsed.data;
  const count = await sendMessage(user, audience, { title, body });
  if (!count) return { ok: false, error: "Nobody matches this choice, so nothing was sent." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: `Sent to ${count} ${count === 1 ? "person" : "people"}` };
}
