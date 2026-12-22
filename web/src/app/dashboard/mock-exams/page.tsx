import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteMockAction } from "@/app/dashboard/manage-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, button, buttonOutline, formatDateTime } from "@/components/learning/ui";
import { listMocks, listSets } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";
import { SKILLS, skillLabels } from "@/lib/learning/types";

export const metadata: Metadata = { title: "Mock exams", robots: { index: false, follow: false } };

export default async function MockExamsPage() {
  await requireRole(["admin"], "/dashboard/mock-exams");
  const [mocks, sets] = await Promise.all([listMocks({ all: true }), listSets({ all: true })]);
  const now = new Date();
  return (
    <Page>
      <Heading title="Mock exams" text="Build a test from sets in the question bank. A band estimate needs exactly 40 Listening or Reading questions.">
        <Link href="/dashboard/mock-exams/new" className={button}><Plus className="size-4" />New mock test</Link>
      </Heading>
      {mocks.length === 0 && <Empty>No mock tests yet.</Empty>}
      <ul className="space-y-3">
        {mocks.map((mock) => {
          const own = sets.filter((set) => mock.setIds.includes(set.id));
          const parts = SKILLS.flatMap((skill) => { const list = own.filter((set) => set.skill === skill); const count = list.reduce((sum, set) => sum + set.questions.length, 0); return list.length ? [`${skillLabels[skill]} ${count ? `${count} questions` : `${list.length} ${list.length === 1 ? "task" : "tasks"}`}`] : []; });
          return (
            <li key={mock.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="min-w-60 flex-1"><p className="font-semibold">{mock.title}</p><p className="text-sm text-muted-foreground">{parts.join(" · ")} · {own.reduce((sum, set) => sum + set.minutes, 0)} min</p></div>
              {!mock.published && <Tag tone="amber">Draft</Tag>}
              {mock.opensAt && mock.opensAt > now && <Tag tone="amber">Opens {formatDateTime(mock.opensAt)}</Tag>}
              {mock.free && <Tag tone="blue">Free</Tag>}
              <Link href={`/dashboard/mock-exams/${mock.id}`} className={`${buttonOutline} h-9`}>Edit</Link>
              <ActionButton danger action={deleteMockAction.bind(null, mock.id)} confirm={{ title: "Delete this mock test?", text: `"${mock.title}" will be removed. Its question sets stay in the question bank.`, label: "Delete" }}>Delete</ActionButton>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
