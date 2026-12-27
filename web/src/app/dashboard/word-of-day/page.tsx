import type { Metadata } from "next";
import Link from "next/link";
import { deleteDailyWordAction, showTodayAction } from "@/app/dashboard/word-of-day/actions";
import { ActionButton } from "@/components/learning/action-form";
import { Card, Empty, Heading, Page, Tag, button, buttonOutline, formatDate, inputBox } from "@/components/learning/ui";
import { WordForm } from "@/components/word-of-day/word-form";
import { getDailyWord, listDailyWords, WORDS_PER_PAGE } from "@/lib/db/daily-words";
import { requireRole } from "@/lib/learning/access";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Word of the day", robots: { index: false, follow: false } };

const PATH = "/dashboard/word-of-day";
type Props = { searchParams: Promise<{ q?: string | string[]; show?: string | string[]; page?: string | string[] }> };

export default async function WordOfDayPage({ searchParams }: Props) {
  await requireRole(["admin"], PATH);
  const { q, show: wantedShow, page: wantedPage } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 60) : "";
  const show = wantedShow === "shown" ? "shown" : "waiting";
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(wantedPage)) || 1));
  // First today's word: it may be picked right now, and then it isn't waiting any more.
  const current = await getDailyWord();
  const { list, total, waiting, shown } = await listDailyWords(show, search, page);
  const pages = Math.ceil(total / WORDS_PER_PAGE);
  const to = (number: number) => `${PATH}?${new URLSearchParams({ ...(search ? { q: search } : { show }), page: String(number) })}`;
  const tabs = [
    { id: "waiting", label: `Waiting (${waiting})` },
    { id: "shown", label: `Already shown (${shown})` },
  ];

  return (
    <Page>
      <Heading title="Word of the day" text="Everyone sees one word a day. It changes at midnight, Bangladesh time." />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Card title="Today">
          {current ? (
            <>
              <p lang="en" className="font-heading text-xl font-bold">{current.word}</p>
              <p lang="bn" className="mt-1 font-semibold text-primary">{current.meaningBn}</p>
              <p lang="en" className="mt-1 text-sm text-muted-foreground">{current.example}</p>
            </>
          ) : (
            <p className="text-muted-foreground">There are no words yet, so visitors don&apos;t see the button. Add the first one.</p>
          )}
        </Card>
        <Card title="Add a word">
          <p className="-mt-2 mb-4 text-sm text-muted-foreground">Your words come before the starter words, in the order you add them.</p>
          <WordForm />
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Words" className="flex flex-wrap gap-1.5">
          {tabs.map(({ id, label }) => {
            const active = !search && id === show;
            return (
              <Link key={id} href={`${PATH}?show=${id}`} aria-current={active ? "page" : undefined} className={cn("inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50", active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-secondary")}>
                {label}
              </Link>
            );
          })}
        </nav>
        <form action={PATH} role="search" className="flex w-full max-w-sm gap-2">
          <input key={search} type="search" name="q" defaultValue={search} aria-label="Search words" placeholder="Search English or Bangla" className={inputBox} />
          <button type="submit" className={cn(button, "h-auto")}>Search</button>
        </form>
      </div>

      {list.length === 0 && <Empty>{search ? `No word matches "${search}".` : show === "waiting" ? "No words are waiting. Until you add one, the oldest word comes back each day." : "No word was shown yet."}</Empty>}
      {list.length > 0 && (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card shadow-soft">
          {list.map((item) => {
            const isToday = item.day !== undefined && item.day === current?.day;
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5">
                <div className="min-w-60 flex-1">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span lang="en" className="font-bold">{item.word}</span>
                    <span lang="bn" className="font-semibold text-primary">{item.meaningBn}</span>
                    {isToday ? <Tag tone="green">Today</Tag> : item.day && <Tag>Shown {formatDate(new Date(`${item.day}T00:00:00+06:00`))}</Tag>}
                  </p>
                  <p lang="en" className="text-sm text-muted-foreground">{item.example}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!isToday && <ActionButton action={showTodayAction.bind(null, item.id)}>Show today</ActionButton>}
                  <Link href={`${PATH}/${item.id}`} className={cn(buttonOutline, "h-9")}>Edit</Link>
                  <ActionButton danger action={deleteDailyWordAction.bind(null, item.id)} confirm={{ title: `Delete "${item.word}"?`, text: isToday ? "This is today's word. Another word takes its place at once." : "The word is removed from the list.", label: "Delete" }}>Delete</ActionButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={to(page - 1)} className={buttonOutline}>Back</Link>}
          Page {page} of {pages}
          {page < pages && <Link href={to(page + 1)} className={buttonOutline}>Next</Link>}
        </nav>
      )}
    </Page>
  );
}
