import { after } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { subscribe } from "@/lib/db/newsletter";
import { isEmailReady } from "@/lib/email/mailer";
import { sendWelcome } from "@/lib/newsletter/send";
import { fromOurSite, readJson, visitorAddress } from "@/lib/security/request";
import { subscriberEmail } from "@/lib/validations/newsletter";

const bodySchema = z.object({ email: subscriberEmail, agreed: z.literal(true, "Please tick the box first.") });
const error = (message: string, status: number) => Response.json({ error: message }, { status });

// POST /api/newsletter { email, agreed }: someone read the rules and subscribes.
export async function POST(request: Request) {
  if (!fromOurSite(request)) return error("Please use the form on our site.", 403);
  const parsed = bodySchema.safeParse(await readJson(request, 2_000));
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? "Please check your email address.", 400);
  if (!(await checkRateLimit(`newsletter:${visitorAddress(request)}`, 10, 3_600_000))) return error("Too many tries from this address. Please try again in an hour.", 429);

  const person = await subscribe(parsed.data.email);
  if (person && isEmailReady()) after(() => sendWelcome(person).catch((reason) => console.error("[newsletter] welcome email failed:", reason)));
  // The same answer for someone who was subscribed already, so nobody can test whose email is on the list.
  return Response.json({ ok: true });
}
