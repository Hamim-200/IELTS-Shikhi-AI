import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteSetAction } from "@/app/dashboard/manage-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, button, buttonOutline } from "@/components/learning/ui";
import { listSets } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";
import { SKILLS, skillLabels, type Skill } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Question bank", robots: { index: false, follow: false } };

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<{ skill?: string }> }) {
  const user = await requireRole(["teacher", "admin"], "/dashboard/questions");
  const { skill: wanted } = await searchParams;
  const skill = SKILLS.includes(wanted as Skill) ? (wanted as Skill) : null;
  const all = (await listSets({ all: true })).filter((set) => user.role === "admin" || set.published || set.createdBy?.id === user.id);
  const sets = all.filter((set) => !skill || set.skill === skill);
  return (
    <Page>
      <Heading title={`${all.reduce((sum, set) => sum + set.questions.length, 0)} questions in ${all.length} sets`} text="Each set has a passage, script or task and its questions.">
        <Link href="/dashboard/questions/new" className={button}><Plus className="size-4" />New practice set</Link>
      </Heading>
      <nav aria-label="Filter by skill" className="flex flex-wrap gap-2">
        {[null, ...SKILLS].map((item) => <Link key={item ?? "all"} href={item ? `/dashboard/questions?skill=${item}` : "/dashboard/questions"} aria-current={item === skill ? "page" : undefined} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", item === skill ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40")}>{item ? skillLabels[item] : "All"}</Link>)}
      </nav>
      {sets.length === 0 && <Empty>No sets here yet.</Empty>}
      <ul className="space-y-3">
        {sets.map((set) => {
          const mine = user.role === "admin" || set.createdBy?.id === user.id;
          return (
            <li key={set.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
              <div className="min-w-60 flex-1">
                <p className="font-semibold">{set.title}</p>
                <p className="text-sm text-muted-foreground">{skillLabels[set.skill]}{set.focus && ` · ${set.focus}`}{set.questions.length > 0 && ` · ${set.questions.length} questions`} · {set.createdBy ? `by ${set.createdBy.name}` : "built-in"}</p>
              </div>
              {set.mockOnly && <Tag>Mock only</Tag>}
              {!set.published && <Tag tone="amber">Draft</Tag>}
              {set.free && <Tag tone="blue">Free</Tag>}
              <Link href={`/dashboard/practice/${set.id}`} className={`${buttonOutline} h-9`}>View</Link>
              {mine && <Link href={`/dashboard/questions/${set.id}`} className={`${buttonOutline} h-9`}>Edit</Link>}
              {mine && <ActionButton danger action={deleteSetAction.bind(null, set.id)} confirm={{ title: "Delete this set?", text: `"${set.title}" and its questions will be removed. This can't be undone.`, label: "Delete" }}>Delete</ActionButton>}
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
