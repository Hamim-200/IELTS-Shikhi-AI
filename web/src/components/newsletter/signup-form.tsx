"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { newsletterCopy } from "@/content/newsletter";
import { onTypedEmail, readTypedEmail } from "@/lib/newsletter/typed-email";
import { cn } from "@/lib/utils";

/** The rules, the email and the box to agree. After subscribing it shows what happens next. */
export function SignupForm() {
  const fromFooter = useSyncExternalStore(onTypedEmail, readTypedEmail, () => "");
  const [typed, setTyped] = useState<{ email: string; over: string } | null>(null);
  // What was typed here wins, until a new email comes from the footer.
  const email = typed && typed.over === fromFooter ? typed.email : fromFooter;
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [doneFor, setDoneFor] = useState("");
  const [pending, start] = useTransition();
  const doneTitle = useRef<HTMLHeadingElement>(null);
  const done = doneFor !== "" && doneFor === email;

  useEffect(() => {
    if (done) doneTitle.current?.focus();
  }, [done]);

  const submit = () =>
    start(async () => {
      setError("");
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, agreed }) }).catch(() => null);
      if (response?.ok) setDoneFor(email);
      else setError(((await response?.json().catch(() => null)) as { error?: string } | null)?.error ?? "We couldn't save your email. Please try again.");
    });

  if (done) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <span className="flex size-20 -rotate-6 items-center justify-center rounded-full border-4 border-double border-success text-success motion-safe:animate-in motion-safe:zoom-in-150 motion-safe:fade-in-0">
          <MailCheck aria-hidden="true" className="size-9" />
        </span>
        <h2 ref={doneTitle} tabIndex={-1} className="mt-5 font-heading text-2xl font-bold outline-none">{newsletterCopy.doneTitle}</h2>
        <p className="mt-2 break-all font-semibold text-primary">{doneFor.trim().toLowerCase()}</p>
        <p className="mt-2 max-w-md text-muted-foreground">{newsletterCopy.doneText}</p>
        <Link href="/games" className={cn(buttonOutline, "mt-6")}>See the games</Link>
      </div>
    );
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) submit();
      }}
    >
      <dl className="divide-y divide-border">
        {newsletterCopy.rules.map(({ title, text }) => (
          <div key={title} className="grid gap-x-6 gap-y-1 py-4 first:pt-0 sm:grid-cols-[8.5rem_1fr]">
            <dt className="font-heading font-bold">{title}</dt>
            <dd className="text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      <label className="block text-sm font-semibold">
        Email address
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(event) => setTyped({ email: event.target.value, over: fromFooter })}
          placeholder="name@gmail.com"
          className={cn(inputBox, "mt-1.5 h-12 text-base font-normal")}
        />
      </label>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" required checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-0.5 size-5 shrink-0 accent-primary" />
        {newsletterCopy.agree}
      </label>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={cn(button, "h-12 px-7")}>{pending ? "Subscribing…" : "Agree and subscribe"}</button>
        <Link href="/privacy" className="text-sm font-semibold text-primary hover:underline">Privacy Policy</Link>
      </div>
    </form>
  );
}
