import { cookies } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { CHALLENGE_COOKIE, createCode, isChallenge, sessionCookie } from "@/lib/mobile/handoff";

// GET /api/mobile/google/done: Google sends the browser back here. We hand the sign-in over to the app.

export async function GET() {
  const store = await cookies();
  const challenge = store.get(CHALLENGE_COOKIE)?.value;
  const session = isChallenge(challenge) ? await getSession() : null;
  let target = "ieltsshikhi://signed-in";
  if (session && isChallenge(challenge)) {
    target += `?code=${await createCode(challenge, session.session.token)}`;
    // From now on this sign-in belongs to the app, so the browser forgets it.
    store.set({ ...(await sessionCookie(session.session.token)), value: "", maxAge: 0 });
  }
  store.set(CHALLENGE_COOKIE, "", { path: "/api/mobile/google/done", maxAge: 0 });
  return new Response(null, { status: 303, headers: { Location: target, "Cache-Control": "no-store" } });
}
