import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { BookReader } from "@/components/resources/book-reader";
import { findBook, freeBooks, type FreeBook } from "@/content/free-resources";
import { bookInfo } from "@/lib/books/pdf";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => freeBooks.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = findBook((await params).slug);
  return book ? { title: book.title, description: book.description } : {};
}

async function Pages({ book }: { book: FreeBook }) {
  await connection(); // the number of pages comes from the PDF
  return <BookReader slug={book.slug} title={book.title} {...await bookInfo(book)} />;
}

export default async function BookPage({ params }: Props) {
  const book = findBook((await params).slug);
  if (!book) notFound();
  return (
    <main id="main-content" className="flex-1">
      <header className="bg-navy pb-8 pt-24 text-white">
        <div className="mx-auto max-w-3xl px-4">
          <Link href="/free-resources" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft aria-hidden className="size-4" />
            Free resources
          </Link>
          <h1 lang={book.titleLang} className="mt-3 text-3xl font-extrabold tracking-tight">{book.title}</h1>
          <p className="mt-2 text-white/75">{book.description}</p>
        </div>
      </header>
      <Suspense fallback={<div role="status" className="min-h-dvh bg-muted/60 py-20 text-center text-muted-foreground">Opening the book…</div>}>
        <Pages book={book} />
      </Suspense>
    </main>
  );
}
