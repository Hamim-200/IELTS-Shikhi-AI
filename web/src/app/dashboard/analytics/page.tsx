import type { Metadata } from "next";
import { Bar, Card, Heading, Page, Stats } from "@/components/learning/ui";
import { getAnalytics } from "@/lib/db/analytics";
import { requireRole } from "@/lib/learning/access";
import { skillLabels } from "@/lib/learning/types";

export const metadata: Metadata = { title: "Analytics", robots: { index: false, follow: false } };

function Columns({ data, unit }: { data: { label: string; value: number }[]; unit: string }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <figure>
      <div role="img" aria-label={data.map((item) => `${item.label}: ${item.value}`).join(", ")} className="flex h-44 items-end gap-1.5 border-b border-border">
        {data.map((item) => (
          <div key={item.label} title={`${item.label}: ${item.value} ${unit}`} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className="text-xs tabular-nums text-muted-foreground">{item.value || ""}</span>
            <div className="w-full max-w-8 rounded-t bg-primary" style={{ height: `${(item.value / max) * 85}%` }} />
          </div>
        ))}
      </div>
      <figcaption className="mt-1.5 flex justify-between text-xs text-muted-foreground"><span>{data[0]?.label}</span><span>{data.at(-1)?.label}</span></figcaption>
    </figure>
  );
}

export default async function AnalyticsPage() {
  await requireRole(["admin"], "/dashboard/analytics");
  const data = await getAnalytics();
  return (
    <Page>
      <Heading title="The last 14 days" />
      <Stats items={[{ label: "Active learners", value: data.active, hint: "practised in the last 14 days" }, { label: "Approved students", value: data.students }, { label: "Approved teachers", value: data.teachers }, { label: "Work waiting for review", value: data.waiting }]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Practice, tests and submissions per day"><Columns unit="activities" data={data.days.map((day) => ({ label: day.label, value: day.practice }))} /></Card>
        <Card title="New accounts per day"><Columns unit="accounts" data={data.days.map((day) => ({ label: day.label, value: day.signups }))} /></Card>
        <Card title="Average practice score by skill">
          {data.skills.length === 0 ? <p className="text-muted-foreground">No practice in this period.</p> : data.skills.map((item) => <div key={item.skill} className="mb-4 last:mb-0"><p className="mb-1.5 flex justify-between text-sm font-medium"><span>{skillLabels[item.skill]} <span className="text-muted-foreground">({item.count} sets)</span></span><span className="tabular-nums">{item.score}%</span></p><Bar value={item.score} label={`${skillLabels[item.skill]} average`} /></div>)}
        </Card>
        <Card title="Most used practice sets">
          {data.popular.length === 0 ? <p className="text-muted-foreground">No practice in this period.</p> : <ol className="divide-y divide-border">{data.popular.map(([title, count]) => <li key={title} className="flex justify-between gap-3 py-2"><span>{title}</span><span className="tabular-nums text-muted-foreground">{count}</span></li>)}</ol>}
        </Card>
      </div>
    </Page>
  );
}
