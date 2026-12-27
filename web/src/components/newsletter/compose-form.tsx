"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { sendNewsletterAction, sendTestAction } from "@/app/dashboard/newsletter/actions";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { kindLabels, NEWSLETTER_KINDS } from "@/content/newsletter";
import type { ActionResult } from "@/lib/learning/types";
import { newsletterEmail, type NewsletterContent } from "@/lib/newsletter/email";
import { newsletterSchema } from "@/lib/validations/newsletter";
import { cn } from "@/lib/utils";

const blank: NewsletterContent = { kind: "daily", subject: "", body: "", buttonText: "", buttonUrl: "" };

/** Write a newsletter, see it as subscribers will, try it on yourself, then send it to everyone. */
export function ComposeForm({ subscribers }: { subscribers: number }) {
  const router = useRouter();
  const [content, setContent] = useState(blank);
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const change = (values: Partial<NewsletterContent>) => setContent((old) => ({ ...old, ...values }));
  const people = `${subscribers} ${subscribers === 1 ? "subscriber" : "subscribers"}`;
  // Made once for each newsletter. The server sends the same one only once, even after a double click or a lost answer.
  const [id, setId] = useState("");

  function ready() {
    const checked = newsletterSchema.safeParse(content);
    if (!checked.success) toast.error(checked.error.issues[0].message);
    return checked.success;
  }

  const run = (action: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      const result = await action().catch((): ActionResult => ({ ok: false, error: "We got no answer. Reload the page and check the Sent list before you try again." }));
      if (!result.ok) return void toast.error(result.error);
      toast.success(result.message);
      after?.();
    });

  const send = () =>
    run(
      () => sendNewsletterAction(id, content),
      () => {
        setContent(blank);
        setId("");
        router.refresh();
      },
    );

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending || !ready()) return;
          setId((old) => old || crypto.randomUUID());
          setAsking(true);
        }}
      >
        <fieldset>
          <legend className="text-sm font-semibold">What is it?</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {NEWSLETTER_KINDS.map((kind) => (
              <label key={kind} className={cn("inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50", content.kind === kind ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40")}>
                <input type="radio" name="kind" value={kind} checked={content.kind === kind} onChange={() => change({ kind })} className="sr-only" />
                {kindLabels[kind]}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm font-semibold">
          Subject
          <input value={content.subject} maxLength={120} onChange={(event) => change({ subject: event.target.value })} placeholder="Five words for today" className={cn(inputBox, "mt-1.5 font-normal")} />
        </label>
        <div>
          <label htmlFor="newsletter-body" className="text-sm font-semibold">Message</label>
          <textarea id="newsletter-body" aria-describedby="newsletter-help" rows={12} maxLength={10_000} value={content.body} onChange={(event) => change({ body: event.target.value })} placeholder={"Hello! Here is today's update.\n\n## New words\n- **habit**: অভ্যাস"} className={cn(inputBox, "mt-1.5 leading-relaxed")} />
          <p id="newsletter-help" className="mt-1.5 text-sm text-muted-foreground">Start a line with ## for a heading or - for a list. Put **two stars** around bold words. Web addresses become links.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Button (optional)
            <input value={content.buttonText} maxLength={40} onChange={(event) => change({ buttonText: event.target.value })} placeholder="Play today's game" className={cn(inputBox, "mt-1.5 font-normal")} />
          </label>
          <label className="block text-sm font-semibold">
            Button link
            <input value={content.buttonUrl} maxLength={500} onChange={(event) => change({ buttonUrl: event.target.value })} placeholder="/games or https://…" autoCapitalize="none" className={cn(inputBox, "mt-1.5 font-normal")} />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={pending || !subscribers} className={button}><Send aria-hidden="true" className="size-4" />{pending ? "Working…" : `Send to ${people}`}</button>
          <button type="button" disabled={pending} onClick={() => ready() && run(() => sendTestAction(content))} className={buttonOutline}>Send a test to me</button>
        </div>
        <ConfirmDialog open={asking} onOpenChange={setAsking} title={`Send to ${people}?`} description={`"${content.subject}" goes out by email right away. You can't take it back.`} confirmLabel="Send" onConfirm={send} />
      </form>
      <div>
        <p className="text-sm font-semibold">Preview</p>
        {/* sandbox: nothing in the preview can run code or open pages. */}
        <iframe title="Preview of the email" sandbox="" srcDoc={newsletterEmail({ ...content, subject: content.subject || "Subject" }, { site: "", unsubscribe: "#" }).html} className="mt-1.5 h-[34rem] w-full rounded-xl border border-border bg-white" />
      </div>
    </div>
  );
}
