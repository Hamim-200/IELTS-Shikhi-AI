import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Heading, Page } from "@/components/learning/ui";
import { WordForm } from "@/components/word-guess/word-form";
import { getUploadedWord } from "@/lib/db/guess-words";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Edit word", robots: { index: false, follow: false } };

export default async function EditWordPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["teacher", "admin"], "/dashboard/word-content");
  const word = await getUploadedWord((await params).id, user);
  if (!word) notFound();
  const { level, meaningBn, meaning, example, synonym, synonymBn } = word;
  return (
    <Page>
      <Heading title={`Edit: ${word.word}`} back={{ href: "/dashboard/word-content", label: "Word Guess words" }} />
      <WordForm edit={{ id: word.id, row: { word: word.word, level, meaningBn, meaning, example, synonym, synonymBn } }} />
    </Page>
  );
}
