import type { Metadata } from "next";
import { Heading, Page } from "@/components/learning/ui";
import { WordForm } from "@/components/word-guess/word-form";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Add words", robots: { index: false, follow: false } };

export default async function NewWordsPage() {
  await requireRole(["teacher", "admin"], "/dashboard/word-content/new");
  return (
    <Page>
      <Heading title="Add words" text="Type the words, or fill the rows from an Excel or CSV file. Check them, then save." back={{ href: "/dashboard/word-content", label: "Word Guess words" }} />
      <WordForm />
    </Page>
  );
}
