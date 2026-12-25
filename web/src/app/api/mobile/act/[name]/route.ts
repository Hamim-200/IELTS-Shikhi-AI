import { getSession } from "@/lib/auth/session";
import { actions } from "@/lib/mobile/actions";
import { readJson, TOO_BIG } from "@/lib/security/request";
import { fail, notFound, send, signedOut } from "@/lib/mobile/http";

// POST /api/mobile/act/<name>: runs one of the website's actions for the mobile app.

export async function POST(request: Request, { params }: RouteContext<"/api/mobile/act/[name]">) {
  const { name } = await params;
  const action = actions.get(name);
  if (!action) return notFound();
  // Another website can't send this header without our permission, so it can't act for a signed-in visitor.
  if (request.headers.get("x-ielts-app") !== "1") return fail("This address is for the mobile app.", 403);
  if (name !== "redeemCode" && !(await getSession())) return signedOut();
  // The biggest thing the app sends here is a homework photo.
  const sent = await readJson(request, 1_500_000);
  if (sent === TOO_BIG) return fail("That's too big to send.", 413);
  const body = sent as { args?: unknown } | null;
  if (!Array.isArray(body?.args)) return fail("Please try again.");
  return send(await action(...body.args));
}
