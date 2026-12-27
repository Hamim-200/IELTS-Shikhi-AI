"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { getSession } from "@/lib/auth/session";
import { createNewsletter, removeSubscriber, restartNewsletter } from "@/lib/db/newsletter";
import { isEmailReady } from "@/lib/email/mailer";
import { actionUser } from "@/lib/learning/access";
import type { ActionResult } from "@/lib/learning/types";
import { runNewsletter, sendTest } from "@/lib/newsletter/send";
import { newsletterSchema } from "@/lib/validations/newsletter";

// The admin's newsletter actions. Every action checks the role again on the server.

const failed = (error: string): ActionResult => ({ ok: false, error });
const denied = failed("Only the admin can do this.");
const noEmail = failed("Email isn't set up yet. Add GMAIL_USER and GMAIL_APP_PASSWORD to the settings file, then restart the site.");

function done(message: string): ActionResult {
  revalidatePath("/dashboard/newsletter", "layout");
  return { ok: true, message };
}

export async function sendNewsletterAction(id: string, input: unknown): Promise<ActionResult> {
  const user = await actionUser(["admin"]);
  if (!user) return denied;
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Please check the form.");
  if (!z.uuid().safeParse(id).success) return failed("Please reload the page and try again.");
  if (!isEmailReady()) return noEmail;
  const count = await createNewsletter(id, parsed.data, user.name);
  if (count === "exists") return failed("This newsletter was already sent.");
  if (!count) return failed("Nobody has subscribed yet, so nothing was sent.");
  after(() => runNewsletter(id));
  return done(`Sending to ${count} ${count === 1 ? "subscriber" : "subscribers"}`);
}

/** Goes on with a newsletter that stopped before everyone had it. */
export async function resumeNewsletterAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  if (!isEmailReady()) return noEmail;
  if (!(await restartNewsletter(String(id)))) return failed("This newsletter is being sent right now.");
  after(() => runNewsletter(String(id)));
  return done("Sending the rest");
}

export async function sendTestAction(input: unknown): Promise<ActionResult> {
  const user = await actionUser(["admin"]);
  const email = (await getSession())?.user.email;
  if (!user || !email) return denied;
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Please check the form.");
  if (!isEmailReady()) return noEmail;
  if (!(await checkRateLimit(`newsletter-test:${user.id}`, 20, 3_600_000))) return failed("You've sent many tests this hour. Please try again later.");
  try {
    await sendTest(email, parsed.data);
  } catch (error) {
    console.error("[newsletter] test failed:", error);
    return failed("Gmail didn't accept the email. Check GMAIL_USER and GMAIL_APP_PASSWORD in the settings file.");
  }
  return { ok: true, message: `Test sent to ${email}` };
}

export async function removeSubscriberAction(id: string): Promise<ActionResult> {
  if (!(await actionUser(["admin"]))) return denied;
  return (await removeSubscriber(String(id))) ? done("Removed") : failed("This email was already removed.");
}
