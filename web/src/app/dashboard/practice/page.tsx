import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Empty, Heading, Page, Tag } from "@/components/learning/ui";
import { listMySubmissions } from "@/lib/db/classroom";
import { listAttempts, listSets } from "@/lib/db/learning";
import { canOpenSet, getAccess, requireRole } from "@/lib/learning/access";
import { percent } from "@/lib/learning/grading";
import { SKILLS, skillLabels, type Skill } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Practice", robots: { index: false, follow: false } };

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ skill?: string }> }) {
  const user = await requireRole(["student"], "/dashboard/practice");
  const [{ skill: wanted }, sets, attempts, submissions, access] = await Promise.all([searchParams, listSets(), listAttempts(user.id), listMySubmissions(user.id), getAccess(user)]);
  const skill = SKILLS.includes(wanted as Skill) ? (wanted as Skill) : null;
  const best = new Map<string, number>();
  for (const attempt of attempts) best.set(attempt.setId, Math.max(best.get(attempt.setId) ?? 0, percent(attempt.correct, attempt.total)));
  const sent = new Set(submissions.map((item) => item.setId));
  const shown = SKILLS.filter((item) => !skill || item === skill);

  return (
    <Page>
      <Heading title="Practice by skill" text="Short sets with every answer explained. Writing and speaking go to a teacher for feedback." />
      <nav aria-label="Filter by skill" className="flex flex-wrap gap-2">
        {[null, ...SKILLS].map((item) => (
          <Link key={item ?? "all"} href={item ? `/dashboard/practice?skill=${item}` : "/dashboard/practice"} aria-current={item === skill ? "page" : undefined} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", item === skill ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40")}>
            {item ? skillLabels[item] : "All"}
          </Link>
        ))}
      </nav>
      {shown.map((item) => {
        const list = sets.filter((set) => set.skill === item);
        if (!list.length && !skill) return null;
        return (
          <section key={item}>
            <h2 className="mb-3 font-heading text-lg font-bold text-foreground">{skillLabels[item]}</h2>
            {item === "speaking" && <p className="-mt-1 mb-3 text-muted-foreground">Want an answer straight away? <Link href="/dashboard/speaking" className="font-semibold text-primary hover:underline">Talk to Buddy or take an AI speaking test</Link></p>}
            {!list.length && <Empty>No sets yet.</Empty>}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((set) => (
                <li key={set.id}>
                  <Link href={`/dashboard/practice/${set.id}`} className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-primary/40">
                    <span className="font-heading font-bold text-foreground">{set.title}</span>
                    <span className="text-sm text-muted-foreground">{set.focus}</span>
                    <span className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      {best.has(set.id) && <Tag tone="green">Best {best.get(set.id)}%</Tag>}
                      {sent.has(set.id) && <Tag tone="green">Sent</Tag>}
                      {set.free ? <Tag tone="blue">Free</Tag> : !canOpenSet(access, set) && <Tag><Lock className="size-3" />Paid plan</Tag>}
                      <span className="text-xs text-muted-foreground">{set.questions.length ? `${set.questions.length} questions · ` : ""}{set.minutes} min</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Page>
  );
}
