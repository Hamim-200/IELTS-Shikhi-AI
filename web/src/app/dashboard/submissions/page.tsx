import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Heading, Page, Tag, formatDateTime } from "@/components/learning/ui";
import { listSubmissionsFor } from "@/lib/db/classroom";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";
import { skillLabels } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Submissions", robots: { index: false, follow: false } };

export default async function SubmissionsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireRole(["teacher"], "/dashboard/submissions");
  const status = (await searchParams).status === "reviewed" ? "reviewed" : "waiting";
  const items = await listSubmissionsFor(user, status);
  const people = await getPeople(items.map((item) => item.userId));
  return (
    <Page narrow>
      <Heading title="Student work" text="From your students, and from students who aren't in a course yet. The oldest waiting work comes first." />
      <nav aria-label="Filter by status" className="flex gap-2">
        {(["waiting", "reviewed"] as const).map((item) => <Link key={item} href={`/dashboard/submissions?status=${item}`} aria-current={item === status ? "page" : undefined} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", item === status ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40")}>{item === "waiting" ? "Waiting" : "Reviewed"}</Link>)}
      </nav>
      {items.length === 0 ? <Empty>{status === "waiting" ? "Nothing is waiting for you." : "No reviewed work yet."}</Empty> : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item._id}>
              <Link href={`/dashboard/submissions/${item._id}`} className="block rounded-2xl border border-border bg-card p-5 shadow-soft hover:border-primary/40">
                <span className="flex flex-wrap items-center gap-2"><strong className="flex-1">{people.get(item.userId)?.name ?? "Student"}</strong><Tag tone="blue">{skillLabels[item.skill]}</Tag>{item.hasAudio && <Tag>Recording</Tag>}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{item.title} · {item.words} words · {formatDateTime(item.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
