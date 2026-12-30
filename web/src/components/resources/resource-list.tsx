"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";
import { BookOpen } from "lucide-react";
import { DownloadButton } from "@/components/resources/download-button";
import { bookHref, type FreeBook } from "@/content/free-resources";
import { cn } from "@/lib/utils";

// Each free book on its own wide, coloured stage. The cover is the star: real pages of the book fan out
// behind it when it comes into view, and a page rises when its link is pointed at.

const yellow = "bg-[#ffc72e]";
const stages: Record<FreeBook["stage"], { section: string; text: string; read: string; download: string; part: string }> = {
  navy: {
    section: "bg-navy text-white",
    text: "text-white/80",
    read: `${yellow} text-navy focus-visible:ring-white`,
    download: "border-2 border-white/35 hover:bg-white/10 focus-visible:ring-white",
    part: "bg-white/10 hover:bg-white hover:text-navy focus-visible:bg-white focus-visible:text-navy",
  },
  yellow: {
    section: `${yellow} text-navy`,
    text: "text-navy/85",
    read: "bg-navy text-white focus-visible:ring-navy/50",
    download: "border-2 border-navy/40 hover:bg-navy/10 focus-visible:ring-navy/50",
    part: "bg-navy/10 hover:bg-navy hover:text-white focus-visible:bg-navy focus-visible:text-white",
  },
  blue: {
    section: "bg-primary text-white",
    text: "text-white/90",
    read: `${yellow} text-navy focus-visible:ring-white`,
    download: "border-2 border-white/45 hover:bg-white/10 focus-visible:ring-white",
    part: "bg-white/15 hover:bg-white hover:text-navy focus-visible:bg-white focus-visible:text-navy",
  },
};

type Props = {
  book: FreeBook;
  /** The page's own title. Only for the first book, at the top of the page. */
  intro?: ReactNode;
  /** Book on the left. */
  flip?: boolean;
};

export function BookStage({ book, intro, flip }: Props) {
  const first = Boolean(intro);
  const art = useRef<HTMLDivElement>(null);
  const open = useInView(art, { once: true, amount: 0.4 });
  const [raised, setRaised] = useState<number | null>(null);
  const style = stages[book.stage];
  const middle = (book.parts.length - 1) / 2;

  return (
    <section aria-labelledby={`book-${book.slug}`} className={cn("overflow-x-clip", style.section)}>
      <div className={cn("mx-auto grid max-w-7xl items-center gap-x-8 gap-y-12 px-4 sm:px-6", flip ? "lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]", first ? "pb-20 pt-24 lg:pb-24 lg:pt-36" : "py-24 lg:py-28")}>
        {intro && <div className="mb-8 lg:hidden">{intro}</div>}
        <div ref={art} className={cn("relative mx-auto w-[62vw] max-w-[16.5rem] [--spread:15deg] sm:max-w-xs sm:[--spread:20deg] lg:w-full lg:max-w-[17.5rem] xl:max-w-[25rem]", !flip && "lg:order-2")}>
          <div aria-hidden="true">
            {book.parts.map((part, index) => (
              <div
                key={part.page}
                style={{ "--turn": open && middle ? (index - middle) / middle : 0, "--rise": raised === index ? "-17%" : open ? "-7%" : "0%" } as CSSProperties}
                className="absolute inset-0 origin-bottom transition-transform duration-700 ease-[cubic-bezier(0.2,0.9,0.3,1.1)] [transform:rotate(calc(var(--turn)*var(--spread)*1.35))_translateY(var(--rise))_scale(0.93)] motion-reduce:transition-none"
              >
                {/* Drawn by our own server (app/api/books). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/books/${book.slug}/pages/${part.page}`} alt="" loading={first ? "eager" : "lazy"} decoding="async" className="size-full rounded-lg bg-white object-cover shadow-[0_6px_24px_rgb(16_28_61/0.35)] ring-1 ring-white/25" />
              </div>
            ))}
          </div>
          <Link href={bookHref(book)} tabIndex={-1} aria-hidden="true" className="relative block -rotate-2 transition-transform duration-300 hover:-translate-y-2 hover:rotate-0 motion-reduce:transition-none">
            {/* The two hard shadows are the edge of the paper, so the cover reads as a thick book. */}
            <Image src={`/books/${book.cover}`} alt="" width={900} height={1274} priority={first} sizes="(min-width: 1024px) 400px, 62vw" className="h-auto w-full rounded-l-sm rounded-r-lg shadow-[4px_3px_0_#fff,5px_4px_0_#c3cbdc,9px_7px_0_#fff,10px_8px_0_#c3cbdc,18px_28px_50px_rgb(16_28_61/0.55)]" />
          </Link>
        </div>

        <div className={cn("relative min-w-0", flip && "lg:pl-10")}>
          {intro && <div className="mb-10 hidden lg:block">{intro}</div>}
          <h2 id={`book-${book.slug}`} lang={book.titleLang} className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl xl:text-6xl">{book.title}</h2>
          <p className={cn("mt-5 max-w-prose text-lg", style.text)}>{book.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={bookHref(book)} aria-label={`Read ${book.title}`} className={cn("inline-flex h-12 items-center gap-2 rounded-full px-6 font-bold outline-none transition-[filter] hover:brightness-110 focus-visible:ring-3", style.read)}>
              <BookOpen aria-hidden className="size-5" />
              Read here
            </Link>
            <DownloadButton slug={book.slug} title={book.title} className={cn("h-12 px-6 text-base", style.download)} />
          </div>
          {book.parts.length > 0 && (
            <nav aria-label={`Parts of ${book.title}`} className="mt-8">
              <p className="font-semibold">Start where you like</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {book.parts.map((part, index) => (
                  <li key={part.page}>
                    <Link
                      href={`${bookHref(book)}#page-${part.page}`}
                      onPointerEnter={() => setRaised(index)}
                      onPointerLeave={() => setRaised(null)}
                      onFocus={() => setRaised(index)}
                      onBlur={() => setRaised(null)}
                      className={cn("inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-bold outline-none transition-colors", style.part)}
                    >
                      {part.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
