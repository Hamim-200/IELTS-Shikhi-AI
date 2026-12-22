import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Heading, Page, Tag, button, formatDate } from "@/components/learning/ui";
import { listFeedbackBy, listMySubmissions } from "@/lib/db/classroom";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";
import { skillLabels } from "@/lib/learning/types";

export const metadata: Metadata = { title: "Feedback", robots: { index: false, follow: false } };

export default async function FeedbackPage() {
  const user = await requireRole(["student", "teacher"], "/dashboard/feedback");
  const teacher = user.role === "teacher";
  const items = teacher ? await listFeedbackBy(user.id) : await listMySubmissions(user.id);
  const people = teacher ? await getPeople(items.map((item) => item.userId)) : null;
  return (
    <Page narrow>
      <Heading title={teacher ? "Feedback you've given" : "Your work and feedback"} text={teacher ? "Open one to read it again or change it." : "Answers you sent, with your teacher's comments."}>
        {!teacher && <Link href="/dashboard/practice?skill=writing" className={button}>New answer</Link>}
      </Heading>
      {items.length === 0 ? (
        <Empty>{teacher ? "You haven't reviewed any work yet." : "You haven't sent any answers yet. Start with a free writing task."}</Empty>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item._id}>
              <Link href={teacher ? `/dashboard/submissions/${item._id}` : `/dashboard/feedback/${item._id}`} className="block rounded-2xl border border-border bg-card p-5 shadow-soft hover:border-primary/40">
                <span className="flex flex-wrap items-center gap-2"><strong className="flex-1">{item.title}</strong><Tag tone="blue">{skillLabels[item.skill]}</Tag><Tag tone={item.status === "reviewed" ? "green" : "amber"}>{item.status === "reviewed" ? "Reviewed" : "Waiting"}</Tag></span>
                <span className="mt-1 block text-sm text-muted-foreground">{teacher ? people?.get(item.userId)?.name ?? "Student" : `Sent ${formatDate(item.createdAt)}`}</span>
                {item.feedback && <span className="mt-2 line-clamp-2 block text-sm">{item.feedback.comment}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
