import "server-only";
import { getSession } from "@/lib/auth/session";
import { actionUser } from "@/lib/learning/access";

// Shared by every address the mobile app uses (app/api/mobile).

export const fail = (error: string, status = 400) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
export const send = (data: unknown) => Response.json(data, { headers: { "Cache-Control": "no-store" } });
export const signedOut = () => fail("Please log in again.", 401);
export const notFound = () => fail("We couldn't find this.", 404);

export type Role = "student" | "teacher" | "admin";
export const everyone: Role[] = ["student", "teacher", "admin"];
export type MobileUser = NonNullable<Awaited<ReturnType<typeof actionUser>>>;

/** The approved user with one of these roles, or the answer that says why not. */
export async function mobileUser(roles: Role[]): Promise<{ user: MobileUser; error?: never } | { user?: never; error: Response }> {
  if (!(await getSession())) return { error: signedOut() };
  const user = await actionUser(roles);
  return user ? { user } : { error: fail("Your account can't open this.", 403) };
}
