"use client";

import { useId, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveTypedEmail } from "@/lib/newsletter/typed-email";
import { cn } from "@/lib/utils";

/** The footer form. It takes the email to the page with the rules; nothing is saved before the person agrees there. */
export function NewsletterForm() {
  const inputId = useId();
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveTypedEmail(String(new FormData(event.currentTarget).get("email")).trim());
    event.currentTarget.reset();
    router.push("/newsletter");
  }

  return (
    <form onSubmit={handleSubmit}>
      <Label htmlFor={inputId} className="sr-only">
        Email address
      </Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={inputId}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className="h-11 rounded-full border-white/20 bg-white/5 px-4 text-white placeholder:text-white/40"
        />
        <button
          type="submit"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 shrink-0 rounded-full bg-white px-5 font-semibold text-navy hover:bg-white/90",
          )}
        >
          Subscribe
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
