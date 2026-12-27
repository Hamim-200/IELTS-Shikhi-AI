import type { Metadata } from "next";
import { resumeNewsletterAction } from "@/app/dashboard/newsletter/actions";
import { ActionButton } from "@/components/learning/action-form";
import { Bar, Card, Empty, Heading, Page, Stats, Tag, formatDateTime } from "@/components/learning/ui";
import { ComposeForm } from "@/components/newsletter/compose-form";
import { NewsletterTabs } from "@/components/newsletter/newsletter-tabs";
import { RefreshWhileSending } from "@/components/newsletter/refresh-while-sending";
import { kindLabels } from "@/content/newsletter";
import { countNewsletters, listNewsletters, subscriberCounts, type SentNewsletter } from "@/lib/db/newsletter";
import { isEmailReady, siteUrl } from "@/lib/email/mailer";
import { requireRole } from "@/lib/learning/access";
import { asDoc, docText } from "@/lib/newsletter/doc";
import { DAILY_LIMIT } from "@/lib/newsletter/send";

export const metadata: Metadata = { title: "Newsletter", robots: { index: false, follow: false } };
// Sending starts here and goes on after the page has answered. See MAX_RUN_MS in lib/newsletter/send.ts.
export const maxDuration = 300;

/** Why it isn't finished, and what to do. */
function problem({ stopped, left, failed }: SentNewsletter) {
  if (stopped === "limit") return `${left} didn't get it yet: we send at most ${DAILY_LIMIT} newsletter emails in 24 hours. Send the rest tomorrow.`;
  if (stopped === "email") return `${left} didn't get it yet: Gmail stopped accepting emails. Check the Gmail settings, or try again later.`;
  if (stopped === "failed") return `Gmail refused ${failed} ${failed === 1 ? "address" : "addresses"}. They may be misspelled.`;
  return `${left} didn't get it yet, because the sending was interrupted.`;
}

export default async function NewsletterAdminPage() {
  await requireRole(["admin"], "/dashboard/newsletter");
  const [counts, total, sent] = await Promise.all([subscriberCounts(), countNewsletters(), listNewsletters()]);
  const local = /\/\/(localhost|127\.|192\.168\.)/.test(siteUrl());
  return (
    <Page>
      <Heading title="Newsletter" text="Send a daily update, a weekly update or an offer to everyone who subscribed at the bottom of the site." />
      <NewsletterTabs current="/dashboard/newsletter" />
      <Stats
        items={[
          { label: "Subscribers", value: counts.active },
          { label: "New in 7 days", value: counts.fresh },
          { label: "Unsubscribed", value: counts.left },
          { label: "Newsletters sent", value: total },
        ]}
      />
      {!isEmailReady() && <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm">Email isn&apos;t set up yet, so nothing can be sent. Add GMAIL_USER and GMAIL_APP_PASSWORD to the settings file, then restart the site.</p>}
      {local && <p className="rounded-xl bg-highlight/15 px-4 py-3 text-sm">The site isn&apos;t online yet. Links in the emails, also the unsubscribe link, only open on this computer until BETTER_AUTH_URL is your real address.</p>}
      <Card title="Write a newsletter">
        <ComposeForm subscribers={counts.active} />
      </Card>
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold">Sent</h2>
        {sent.length === 0 && <Empty>Nothing sent yet.</Empty>}
        {sent.some((item) => item.sending) && <RefreshWhileSending />}
        <ul className="space-y-3">
          {sent.map((item) => {
            const open = !item.sending && (item.left > 0 || item.failed > 0);
            return (
              <li key={item.id} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="min-w-0 flex-1 break-words font-semibold">{item.subject}</p>
                  {item.kind !== "welcome" && <Tag tone="blue">{kindLabels[item.kind]}</Tag>}
                  <Tag tone={item.sending ? "amber" : open ? "red" : "green"}>{item.sending ? `Sending ${item.sent} of ${item.total}` : `Sent to ${item.sent} of ${item.total}`}</Tag>
                </div>
                {item.sending && <div className="mt-3"><Bar value={item.total ? Math.round((item.sent / item.total) * 100) : 0} label={`Sending ${item.subject}`} /></div>}
                {open && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-destructive/10 px-4 py-3 text-sm">
                    <p className="min-w-52 flex-1">{problem(item)}</p>
                    <ActionButton action={resumeNewsletterAction.bind(null, item.id)}>{item.left ? "Send the rest" : "Try again"}</ActionButton>
                  </div>
                )}
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer font-semibold text-primary">Read it</summary>
                  <p className="mt-2 max-w-3xl whitespace-pre-line break-words">{docText(asDoc(item.body))}</p>
                </details>
                <p className="mt-2 text-xs text-muted-foreground">{formatDateTime(item.createdAt)}, by {item.by}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </Page>
  );
}
