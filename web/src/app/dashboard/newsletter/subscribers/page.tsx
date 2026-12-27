import type { Metadata } from "next";
import Link from "next/link";
import { removeSubscriberAction } from "@/app/dashboard/newsletter/actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, button, buttonOutline, formatDate, inputBox } from "@/components/learning/ui";
import { NewsletterTabs } from "@/components/newsletter/newsletter-tabs";
import { listSubscribers, SUBSCRIBERS_PER_PAGE } from "@/lib/db/newsletter";
import { requireRole } from "@/lib/learning/access";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Newsletter subscribers", robots: { index: false, follow: false } };

const PATH = "/dashboard/newsletter/subscribers";
type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };

export default async function SubscribersPage({ searchParams }: Props) {
  await requireRole(["admin"], PATH);
  const { q, page: wanted } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(wanted)) || 1));
  const { list, total } = await listSubscribers(search, page);
  const pages = Math.ceil(total / SUBSCRIBERS_PER_PAGE);
  const to = (number: number) => `${PATH}?${new URLSearchParams({ ...(search && { q: search }), page: String(number) })}`;
  return (
    <Page>
      <Heading title="Subscribers" text="Everyone who gave their email at the bottom of the site and agreed to the rules." />
      <NewsletterTabs current={PATH} />
      <form action={PATH} role="search" className="flex max-w-md gap-2">
        <input type="search" name="q" defaultValue={search} aria-label="Search by email" placeholder="Search by email" className={inputBox} />
        <button type="submit" className={cn(button, "h-auto")}>Search</button>
      </form>
      {list.length === 0 && <Empty>{search ? `No email contains "${search}".` : "Nobody has subscribed yet."}</Empty>}
      {list.length > 0 && (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card shadow-soft">
          {list.map((person) => (
            <li key={person._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <p className="min-w-52 flex-1 break-all font-semibold">{person.email}</p>
              <Tag tone={person.active ? "green" : "plain"}>{person.active ? "Subscribed" : "Unsubscribed"}</Tag>
              <span className="text-sm text-muted-foreground">{formatDate(person.unsubscribedAt ?? person.subscribedAt)}</span>
              <ActionButton danger action={removeSubscriberAction.bind(null, person._id)} confirm={{ title: "Remove this email?", text: `${person.email} is deleted from the list and gets no more newsletters.`, label: "Remove" }}>Remove</ActionButton>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={to(page - 1)} className={buttonOutline}>Newer</Link>}
          Page {page} of {pages}
          {page < pages && <Link href={to(page + 1)} className={buttonOutline}>Older</Link>}
        </nav>
      )}
    </Page>
  );
}
