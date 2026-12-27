import "server-only";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { newsletterCopy } from "@/content/newsletter";
import { endNewsletter, getNewsletter, sentToday, setDelivery, takeDelivery, type StopReason } from "@/lib/db/newsletter";
import { openBulkMailer, sendEmail, siteUrl, type Email } from "@/lib/email/mailer";
import { newsletterEmail, type NewsletterContent } from "@/lib/newsletter/email";

// Sends newsletters through Gmail, after the admin's click. Each result is saved, so a stopped newsletter can go on.

/** Gmail allows about 500 emails in 24 hours. The rest is kept for password, approval and welcome emails. */
export const DAILY_LIMIT = 350;
const WELCOME_LIMIT = 50;
const CONNECTIONS = 3;
/** A little less than maxDuration on the admin page, so a host never cuts us off in the middle of an email. */
const MAX_RUN_MS = 280_000;

/** The email for one subscriber, with their own unsubscribe link. */
function emailFor(person: { email: string; token: string }, content: NewsletterContent): Email {
  const site = siteUrl();
  const query = `?t=${person.token}`;
  return {
    to: person.email,
    ...newsletterEmail(content, { site, unsubscribe: `${site}/newsletter/unsubscribe${query}` }),
    // Gmail and other mail apps show their own "Unsubscribe" button for these. They only accept https.
    ...(site.startsWith("https://") && {
      headers: { "List-Unsubscribe": `<${site}/api/newsletter/unsubscribe${query}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    }),
  };
}

/** True when only this address is the problem. Otherwise Gmail itself said no, and the next address would fail too. */
function isBadAddress(error: unknown) {
  const { code, responseCode = 0, response = "" } = error as { code?: string; responseCode?: number; response?: string };
  return code === "EENVELOPE" && (responseCode === 0 || responseCode >= 500) && !/5\.4\.5|limit|quota|5\.7\./i.test(response);
}

export async function runNewsletter(id: string) {
  const content = await getNewsletter(id);
  if (!content) return;
  const end = Date.now() + MAX_RUN_MS;
  let stopped: StopReason | null = null;
  let mailer: ReturnType<typeof openBulkMailer> | null = null;

  const worker = async (send: (email: Email) => Promise<unknown>) => {
    while (!stopped) {
      if (Date.now() > end) return void (stopped = "time");
      if ((await sentToday()) >= DAILY_LIMIT) return void (stopped = "limit");
      const next = await takeDelivery(id);
      if (!next) return;
      if (!next.person) {
        await setDelivery(next.id, "skipped");
        continue;
      }
      try {
        await send(emailFor(next.person, content));
        await setDelivery(next.id, "sent");
      } catch (error) {
        const bad = isBadAddress(error);
        await setDelivery(next.id, bad ? "failed" : "waiting");
        if (bad) continue;
        console.error("[newsletter] stopped:", error);
        stopped = "email";
      }
    }
  };

  try {
    mailer = openBulkMailer(CONNECTIONS);
    const { send } = mailer;
    await Promise.all(Array.from({ length: CONNECTIONS }, () => worker(send)));
  } catch (error) {
    console.error("[newsletter] failed:", error);
    stopped = "email";
  } finally {
    mailer?.close();
    // Whether anyone is left is checked again when the page shows it.
    await endNewsletter(id, stopped);
  }
}

/** To the admin only. The unsubscribe link in it does nothing. */
export async function sendTest(to: string, content: NewsletterContent) {
  await sendEmail({ to, ...newsletterEmail({ ...content, subject: `Test: ${content.subject}` }, { site: siteUrl(), unsubscribe: `${siteUrl()}/newsletter/unsubscribe` }) });
}

/** The first email, with the rules and the way out. If it can't be sent, the person is still subscribed. */
export async function sendWelcome(person: { email: string; token: string }) {
  if (!(await checkRateLimit("newsletter-welcome", WELCOME_LIMIT, 86_400_000))) return;
  await sendEmail(
    emailFor(person, {
      kind: "welcome",
      subject: "You're subscribed to IELTS Shikhi AI",
      body: `Thank you for subscribing. Here is what to expect:\n\n${newsletterCopy.rules.map(({ title, text }) => `- **${title}:** ${text}`).join("\n")}\n\nIf it wasn't you, use the unsubscribe link below.`,
      buttonText: "Play an English game",
      buttonUrl: "/games",
    }),
  );
}
