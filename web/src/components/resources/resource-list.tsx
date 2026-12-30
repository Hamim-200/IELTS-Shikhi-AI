import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { DownloadButton } from "@/components/resources/download-button";
import { bookHref, type FreeBook } from "@/content/free-resources";

/** The free books: cover, a few words, read and download. */
export function BookList({ books }: { books: FreeBook[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-14 lg:grid-cols-2">
      {books.map((book) => (
        <li key={book.slug} className="flex flex-col gap-6 sm:flex-row">
          <Link href={bookHref(book)} tabIndex={-1} aria-hidden="true" className="w-44 shrink-0 self-start sm:w-52">
            <Image src={`/books/${book.cover}`} alt="" width={416} height={589} className="h-auto w-full rounded-lg border border-border shadow-lift transition-transform motion-safe:hover:-translate-y-1" />
          </Link>
          <div className="flex min-w-0 flex-col items-start">
            <h2 lang={book.titleLang} className="text-2xl font-extrabold tracking-tight">
              <Link href={bookHref(book)} className="rounded outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring">{book.title}</Link>
            </h2>
            <p className="mt-3 text-muted-foreground">{book.description}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={bookHref(book)} aria-label={`Read ${book.title}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-[filter] hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring">
                <BookOpen aria-hidden className="size-4" />
                Read here
              </Link>
              <DownloadButton slug={book.slug} title={book.title} className="border border-border hover:bg-muted" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
