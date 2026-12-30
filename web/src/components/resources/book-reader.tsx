"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { DownloadButton } from "@/components/resources/download-button";

type Props = { slug: string; title: string; pages: number; /** Width divided by height. */ ratio: number };

const arrow = "inline-flex size-10 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-40";

/** All pages under each other. A page loads when the reader gets close to it. */
export function BookReader({ slug, title, pages, ratio }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(1);
  /** What is being typed in the page box, until Enter. */
  const [typed, setTyped] = useState<string | null>(null);

  // The page that crosses the middle of the window is the one being read.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.page));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const item of list.current?.children ?? []) observer.observe(item);
    return () => observer.disconnect();
  }, [pages]);

  // A link like /free-resources/my-book#page-43 opens the book there.
  useEffect(() => {
    const page = /^#page-(\d+)$/.exec(window.location.hash)?.[1];
    if (page) document.getElementById(`page-${page}`)?.scrollIntoView({ block: "start" });
  }, []);

  const go = (page: number) => list.current?.children[Math.min(pages, Math.max(1, page)) - 1]?.scrollIntoView({ block: "start" });

  return (
    <div className="bg-muted/60">
      <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-3 py-2">
          <div className="flex items-center gap-1 text-sm">
            <button type="button" onClick={() => go(current - 1)} disabled={current <= 1} aria-label="Previous page" className={arrow}><ChevronUp aria-hidden className="size-5" /></button>
            <button type="button" onClick={() => go(current + 1)} disabled={current >= pages} aria-label="Next page" className={arrow}><ChevronDown aria-hidden className="size-5" /></button>
            <form
              className="flex items-center gap-1.5 tabular-nums"
              onSubmit={(event) => {
                event.preventDefault();
                if (Number(typed)) go(Number(typed));
                setTyped(null);
              }}
            >
              <input
                value={typed ?? current}
                onChange={(event) => setTyped(event.target.value.replace(/\D/g, "").slice(0, 4))}
                onFocus={(event) => event.target.select()}
                onBlur={() => setTyped(null)}
                inputMode="numeric"
                aria-label="Go to page"
                className="h-9 w-14 rounded-lg border border-border bg-card text-center font-semibold outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
              />
              <span className="whitespace-nowrap text-muted-foreground">of {pages}</span>
            </form>
          </div>
          <DownloadButton slug={slug} title={title} compact className="h-10 bg-primary px-4 text-primary-foreground hover:brightness-110" />
        </div>
      </div>

      <ol ref={list} className="mx-auto max-w-3xl space-y-4 px-2 py-6 sm:px-4">
        {Array.from({ length: pages }, (_, index) => (
          <li key={index} id={`page-${index + 1}`} data-page={index + 1} className="scroll-mt-32 overflow-hidden rounded-lg border border-border bg-white shadow-soft" style={{ aspectRatio: ratio }}>
            {/* Drawn by our own server (app/api/books), already in the right size. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/books/${slug}/pages/${index + 1}`} alt={`Page ${index + 1}`} loading={index ? "lazy" : "eager"} decoding="async" className="size-full object-contain" />
          </li>
        ))}
      </ol>
    </div>
  );
}
