"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function NewsletterForm() {
  const inputId = useId();
  const [notLive, setNotLive] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Saving an email needs the database, which comes with the backend phase.
    // Until then we say so honestly instead of pretending to subscribe.
    // When the backend is ready, replace this line with a server action.
    setNotLive(true);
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
      <p role="status" className="mt-3 min-h-5 text-sm text-highlight">
        {notLive && "Newsletter signup is not live yet, so your email was not saved. It opens soon."}
      </p>
    </form>
  );
}