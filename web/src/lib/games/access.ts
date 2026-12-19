import "server-only";
import { redirect } from "next/navigation";
import type { AuthUser } from "@/lib/auth/auth";
import { requireUser } from "@/lib/auth/session";

// Who may use the games and the typing content pages. Always checked on the server.

export function canPlay(user: AuthUser) {
  return user.role === "admin" || user.status === "approved";
}

export function canManageContent(user: AuthUser) {
  return user.role === "admin" || (user.role === "teacher" && user.status === "approved");
}

/** Approved students and teachers, and the admin (teachers can try their own exercises). */
export async function requirePlayer(nextPath = "/dashboard/games") {
  const user = await requireUser(nextPath);
  if (!canPlay(user)) redirect("/dashboard");
  return user;
}

/** Approved teachers and the admin. */
export async function requireContentManager() {
  const user = await requireUser("/dashboard/typing-content");
  if (!canManageContent(user)) redirect("/dashboard");
  return user;
}
