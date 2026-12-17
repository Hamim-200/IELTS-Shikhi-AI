import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type AuthUser } from "@/lib/auth/auth";

// Server helpers. Always check access here, on the server, never only in the browser.

// cache(): the layout and the page can both ask for the session, but it is read only once per request.
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/** The signed-in user, or a redirect to /login. */
export async function requireUser(nextPath = "/dashboard"): Promise<AuthUser> {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return session.user;
}

/** A Google user who hasn't picked a role yet must finish the profile first. */
export function needsProfile(user: AuthUser) {
  return user.role !== "admin" && !user.role;
}

/** Only the admin, everyone else gets a redirect. */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser("/dashboard/approvals");
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
