import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { AuthUser } from "@/lib/auth/auth";
import type { Role } from "@/lib/auth/roles";
import { getSession, requireUser } from "@/lib/auth/session";
import { getActiveAccess } from "@/lib/db/payments";
import { getSettings } from "@/lib/db/platform";
import type { Lesson, MockExam, PracticeSet } from "@/lib/learning/types";

// Who may open what. Always checked on the server.

function allowed(user: AuthUser, roles: Role[]) {
  return roles.includes(user.role as Role) && (user.role === "admin" || user.status === "approved");
}

/** For pages: the user, or a redirect to the dashboard home. */
export async function requireRole(roles: Role[], path: string) {
  await connection(); // these pages use the current time, so they always run for a real request
  const user = await requireUser(path);
  if (!allowed(user, roles)) redirect("/dashboard");
  return { id: user.id, name: user.name, role: user.role as Role };
}

/** For server actions: the user, or null. */
export async function actionUser(roles: Role[]) {
  const session = await getSession();
  if (!session || !allowed(session.user, roles)) return null;
  return { id: session.user.id, name: session.user.name, role: session.user.role as Role };
}

export type Access = { all: boolean; basic: boolean; ielts: boolean; mock: boolean };

/** What this person's plan opens. Teachers and the admin can open everything. */
export async function getAccess(user: { id: string; role: string }): Promise<Access> {
  if (user.role !== "student") return { all: true, basic: true, ielts: true, mock: true };
  const [plans, settings] = await Promise.all([getActiveAccess(user.id), getSettings()]);
  if (settings.openAccess) return { all: true, basic: true, ielts: true, mock: true };
  const ielts = Boolean(plans.ielts);
  return { all: false, basic: Boolean(plans["basic-english"]), ielts, mock: ielts || Boolean(plans["mock-10"]) };
}

export function canOpenLesson(access: Access, lesson: Pick<Lesson, "free" | "stepId">) {
  return lesson.free || (lesson.stepId.startsWith("basic") ? access.basic : access.ielts);
}

export function canOpenSet(access: Access, set: Pick<PracticeSet, "free" | "skill">) {
  return set.free || access.ielts || (set.skill === "grammar" && access.basic);
}

export function canOpenMock(access: Access, mock: Pick<MockExam, "free">) {
  return mock.free || access.mock;
}
