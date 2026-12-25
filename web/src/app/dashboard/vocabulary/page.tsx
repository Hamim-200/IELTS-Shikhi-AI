import type { Metadata } from "next";
import Link from "next/link";
import { VocabTrainer } from "@/components/learning/vocab-trainer";
import { Bar, Heading, Page } from "@/components/learning/ui";
import { allWords, topics } from "@/content/learning/vocabulary";
import { getLearning } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";
import { percent } from "@/lib/learning/grading";

export const metadata: Metadata = { title: "Vocabulary", robots: { index: false, follow: false } };

export default async function VocabularyPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const user = await requireRole(["student"], "/dashboard/vocabulary");
  const [{ topic: wanted }, { vocab }] = await Promise.all([searchParams, getLearning(user.id)]);
  const topic = topics.find((item) => item.id === wanted);
  const now = new Date();
  const due = allWords.filter((word) => vocab[word.id] && vocab[word.id].due <= now);
  const fresh = allWords.filter((word) => !vocab[word.id]).slice(0, Math.max(0, 10 - due.length));
  const known = (words: typeof allWords) => words.filter((word) => (vocab[word.id]?.box ?? 0) >= 3).length;

  return (
    <Page narrow>
      <Heading title={topic ? topic.title : "Today's words"} text={topic ? <span lang="bn">{topic.titleBn}</span> : `${due.length} to review, ${fresh.length} new. Words you know come back after 1, 2, 4, 8 and 16 days.`} back={topic ? { href: "/dashboard/vocabulary", label: "Today's words" } : undefined} />
      <VocabTrainer key={topic?.id ?? "today"} words={topic ? topic.words : [...due, ...fresh].slice(0, 20)} />
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold">Topics</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {topics.map((item) => (
            <li key={item.id}>
              <Link href={`/dashboard/vocabulary?topic=${item.id}`} className="block rounded-2xl border border-border bg-card p-4 shadow-soft hover:border-primary/40">
                <span className="flex justify-between gap-3 font-semibold"><span>{item.title}</span><span className="text-sm text-muted-foreground">{known(item.words)}/{item.words.length} learned</span></span>
                <span lang="bn" className="mb-2 block text-sm text-muted-foreground">{item.titleBn}</span>
                <Bar value={percent(known(item.words), item.words.length)} label={`${item.title} learned`} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
