import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, Mic } from "lucide-react";
import { Card, Page, Tag, button, formatDate } from "@/components/learning/ui";
import { StartButton } from "@/components/speaking/start-button";
import { speakingTests, talkTopics } from "@/content/learning/speaking";
import { listSessions } from "@/lib/db/speaking";
import { getAccess, requireRole } from "@/lib/learning/access";
import { canTalk, canTest } from "@/lib/speaking/request";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Speaking partner", robots: { index: false, follow: false } };

const tile = "group flex h-full w-full flex-col rounded-2xl border border-border bg-card p-5 text-left shadow-soft outline-none transition-[transform,border-color] hover:-translate-y-1 hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50";

export default async function SpeakingPage() {
  const user = await requireRole(["student", "teacher", "admin"], "/dashboard/speaking");
  const [access, past] = await Promise.all([getAccess(user), listSessions(user.id)]);
  const [first] = talkTopics;
  return (
    <Page>
      <section className="relative isolate overflow-hidden rounded-3xl bg-navy p-7 text-white shadow-lift sm:p-10">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_90%_0%,rgba(49,88,200,0.65),transparent_70%)]" />
        <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">Speak. Buddy listens.</h1>
        <p className="mt-3 max-w-xl text-lg text-white/85">Buddy is your AI friend for English. Say it with mistakes, or say it in Bangla. Buddy tells you a better way and keeps the talk going.</p>
        <p lang="bn" className="mt-2 max-w-xl text-white/85">ভুল করে বলো, বাংলায় বলো, শুধু কথা বলো। কোথায় ভুল হলো আর কীভাবে বলতে হতো, Buddy বন্ধুর মতো বুঝিয়ে দেবে।</p>
        <StartButton kind="friend" id={first.id} className="mt-7 inline-flex h-14 items-center gap-2.5 rounded-full bg-highlight px-7 font-bold text-navy outline-none transition-transform focus-visible:ring-4 focus-visible:ring-white/60 active:scale-95"><Mic aria-hidden="true" className="size-5" />Start talking</StartButton>
      </section>

      <section aria-labelledby="topics">
        <h2 id="topics" className="font-heading text-xl font-bold">What do you want to talk about?</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {talkTopics.map((topic, i) => {
            const open = canTalk(access, topic);
            const inside = (
              <>
                <span className="flex items-center justify-between"><topic.icon aria-hidden="true" className="size-7 text-primary" />{open ? topic.free && !access.all && <Tag tone="green">Free</Tag> : <Lock aria-label="Part of a paid plan" className="size-4 text-muted-foreground" />}</span>
                <span className="mt-4 font-heading font-bold text-foreground">{topic.title}</span>
                <span lang="bn" className="text-sm text-muted-foreground">{topic.titleBn}</span>
              </>
            );
            return (
              <li key={topic.id} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
                {open ? <StartButton kind="friend" id={topic.id} className={tile}>{inside}</StartButton> : <Link href="/pricing" className={cn(tile, "opacity-75")}>{inside}</Link>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="tests">
        <h2 id="tests" className="font-heading text-xl font-bold">Take a speaking test</h2>
        <p className="mt-1 max-w-2xl text-muted-foreground">All three parts, like the IELTS Speaking test, in 10 to 15 minutes. You get estimated scores, what went well, your mistakes, and what to practise next.</p>
        <ul className="mt-4 grid gap-4 lg:grid-cols-3">
          {speakingTests.map((test) => {
            const open = canTest(access, test);
            return (
              <li key={test.id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h3 className="flex items-center justify-between gap-2 font-heading text-lg font-bold">{test.title}{open ? test.free && !access.all && <Tag tone="green">Free</Tag> : <Lock aria-hidden="true" className="size-4 text-muted-foreground" />}</h3>
                <p className="mb-5 mt-1 text-muted-foreground">{test.about}</p>
                {open ? <StartButton kind="test" id={test.id} className={cn(button, "mt-auto self-start")}>Start test<ArrowRight aria-hidden="true" className="size-4" /></StartButton> : <Link href="/pricing" className={cn(button, "mt-auto self-start")}>See plans</Link>}
              </li>
            );
          })}
        </ul>
      </section>

      {past.length > 0 && (
        <Card title="Your talks and tests">
          <ul className="divide-y divide-border">
            {past.map((item) => (
              <li key={item._id}>
                <Link href={`/dashboard/speaking/report/${item._id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="font-medium">{item.title}</span>
                  <span className="flex items-center gap-3 text-sm text-muted-foreground">
                    {item.kind === "test" ? <Tag tone="blue">{item.report?.overall ? `Estimated band ${item.report.overall.toFixed(1)}` : "Too short to score"}</Tag> : <Tag>{item.turns.length} {item.turns.length === 1 ? "turn" : "turns"}</Tag>}
                    {formatDate(item.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  );
}
