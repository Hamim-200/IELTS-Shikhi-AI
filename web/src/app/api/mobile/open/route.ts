import { cookies } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/redirect";
import { sessionCookie } from "@/lib/mobile/handoff";
import { signedOut } from "@/lib/mobile/http";

// GET /api/mobile/open?to=/dashboard/courses: the app opens a page of the website, already signed in.

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return signedOut();
  (await cookies()).set(await sessionCookie(session.session.token));
  return new Response(null, { status: 303, headers: { Location: safeNextPath(new URL(request.url).searchParams.get("to")), "Cache-Control": "no-store" } });
}
