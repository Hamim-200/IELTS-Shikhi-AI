import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { CHALLENGE_COOKIE, isChallenge } from "@/lib/mobile/handoff";
import { fail } from "@/lib/mobile/http";

// GET /api/mobile/google?challenge=...: the app opens this in the phone's browser to start Google sign-in.

export async function GET(request: Request) {
  const challenge = new URL(request.url).searchParams.get("challenge");
  if (!isChallenge(challenge)) return fail("Start Google sign-in from the app.");
  const done = "/api/mobile/google/done";
  const { url } = await auth.api.signInSocial({ headers: await headers(), body: { provider: "google", callbackURL: done, newUserCallbackURL: done, errorCallbackURL: done, disableRedirect: true } });
  if (!url) return fail("Google sign-in isn't switched on.", 503);
  (await cookies()).set(CHALLENGE_COOKIE, challenge, { httpOnly: true, secure: new URL(request.url).protocol === "https:", sameSite: "lax", path: done, maxAge: 600 });
  return new Response(null, { status: 303, headers: { Location: url } });
}
