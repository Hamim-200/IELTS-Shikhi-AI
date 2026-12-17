"use server";

import { getSession } from "@/lib/auth/session";
import { completeUserProfile } from "@/lib/db/users";
import { completeProfileSchema, type CompleteProfileValues } from "@/lib/validations/auth";

export type ActionResult = { ok: true } | { ok: false; error: string };

// Saves role, contact number and institution for a new Google user.
export async function completeProfile(values: CompleteProfileValues): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Please log in again." };
  if (session.user.role) return { ok: false, error: "Your profile is already complete." };

  const parsed = completeProfileSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "Please check the form and try again." };

  const { role, phone, institution } = parsed.data;
  const saved = await completeUserProfile(session.user.id, { role, phone, institution });
  return saved ? { ok: true } : { ok: false, error: "Your profile couldn't be saved. Please try again." };
}