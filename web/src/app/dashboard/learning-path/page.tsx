import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { Bar, Card, Heading, Page, Tag } from "@/components/learning/ui";
import { outlineTracks } from "@/content/outline";
import { getLearning, listLessons } from "@/lib/db/learning";
import { canOpenLesson, getAccess, requireRole } from "@/lib/learning/access";
import { percent } from "@/lib/learning/grading";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Learning path", robots: { index: false, follow: false } };

export default async function LearningPathPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const user = await requireRole(["student"], "/dashboard/learning-path");
  const [{ track: wanted }, lessons, learning, access] = await Promise.all([searchParams, listLessons(), getLearning(user.id), getAccess(user)]);
  const track = outlineTracks.find((item) => item.id === wanted) ?? outlineTracks[0];
  const done = new Set(learning.lessons.map((item) => item.id));
  const inTrack = lessons.filter((lesson) => lesson.stepId.startsWith(track.id));
  const next = inTrack.find((lesson) => !done.has(lesson.id) && canOpenLesson(access, lesson));
  const total = percent(inTrack.filter((lesson) => done.has(lesson.id)).length, inTrack.length);

  return (
    <Page narrow>
      <Heading title={track.title} text={track.description} />
      <nav aria-label="Choose a track" className="flex flex-wrap gap-2">
        {outlineTracks.map((item) => (
          <Link key={item.id} href={`/dashboard/learning-path?track=${item.id}`} aria-current={item.id === track.id ? "page" : undefined} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", item.id === track.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40")}>
            {item.shortLabel}
          </Link>
        ))}
      </nav>
      <Card>
        <div className="mb-2 flex justify-between text-sm font-semibold"><span>{total}% finished</span>{next && <Link href={`/dashboard/lessons/${next.id}`} className="text-primary hover:underline">Next: {next.title}</Link>}</div>
        <Bar value={total} label={`${track.title} progress`} />
      </Card>
      {track.phases.map((phase) => (
        <section key={phase.id}>
          <h2 className="font-heading text-lg font-bold text-foreground">{phase.title}</h2>
          <p className="text-sm text-muted-foreground">{phase.label}</p>
          <ol className="mt-3 space-y-3">
            {phase.steps.map((step) => {
              const items = lessons.filter((lesson) => lesson.stepId === step.id);
              const finished = items.length > 0 && items.every((lesson) => done.has(lesson.id));
              return (
                <li key={step.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-primary">{step.label}</p>
                      <h3 className="font-heading font-bold text-foreground">{step.title}</h3>
                      <p className="text-sm text-muted-foreground">{step.summary}</p>
                    </div>
                    {finished && <Tag tone="green">Done</Tag>}
                  </div>
                  <ul className="mt-3 divide-y divide-border border-t border-border">
                    {items.map((lesson) => {
                      const open = canOpenLesson(access, lesson);
                      return (
                        <li key={lesson.id}>
                          <Link href={`/dashboard/lessons/${lesson.id}`} className="flex items-center gap-3 py-2.5 text-sm font-medium hover:text-primary">
                            {done.has(lesson.id) ? <CheckCircle2 aria-label="Done" className="size-5 shrink-0 text-success" /> : open ? <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-border" /> : <Lock aria-label="Paid plan" className="size-5 shrink-0 text-muted-foreground" />}
                            <span className="flex-1">{lesson.title}</span>
                            {lesson.free && <Tag tone="blue">Free</Tag>}
                            <span className="text-xs text-muted-foreground">{lesson.minutes} min</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </Page>
  );
}
