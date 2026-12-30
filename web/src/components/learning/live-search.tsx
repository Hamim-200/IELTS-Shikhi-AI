"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { inputBox } from "@/components/learning/ui";

const WAIT = 300; // milliseconds after the last key, so not every letter asks the server

/** Search by name or email. The list below updates while typing; the rest of the address (like the chosen tab) stays. */
export function LiveSearch({ q }: { q: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [text, setText] = useState(q);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The newest address, for when the wait is over: the tab may have changed in between.
  const latest = useRef(params);
  useEffect(() => {
    latest.current = params;
  }, [params]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function show(value: string) {
    clearTimeout(timer.current);
    const next = new URLSearchParams(latest.current);
    const search = value.trim();
    if (search === (next.get("q") ?? "")) return;
    if (search) next.set("q", search);
    else next.delete("q");
    // replace: the Back button leaves the page instead of going back letter by letter.
    startTransition(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  }

  function type(value: string, wait = WAIT) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => show(value), wait);
  }

  return (
    <form role="search" onSubmit={(event) => { event.preventDefault(); show(text); }} className="relative w-full max-w-sm">
      <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input value={text} onChange={(event) => type(event.target.value)} maxLength={80} autoComplete="off" aria-label="Search by name or email" placeholder="Search by name or email" className={`${inputBox} px-10`} />
      {pending ? (
        <Loader2 aria-hidden="true" className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
      ) : text && (
        <button type="button" onClick={() => type("", 0)} aria-label="Clear search" className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden="true" className="size-4" /></button>
      )}
    </form>
  );
}
