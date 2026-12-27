import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, Heading, Page } from "@/components/learning/ui";
import { WordForm } from "@/components/word-of-day/word-form";
import { findDailyWord } from "@/lib/db/daily-words";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Edit word", robots: { index: false, follow: false } };

export default async function EditWordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"], `/dashboard/word-of-day/${id}`);
  const word = await findDailyWord(id);
  if (!word) notFound();
  return (
    <Page narrow>
      <Heading title={`Edit "${word.word}"`} back={{ href: "/dashboard/word-of-day", label: "Word of the day" }} />
      <Card><WordForm word={word} /></Card>
    </Page>
  );
}
