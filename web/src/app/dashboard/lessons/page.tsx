import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock, Plane } from "lucide-react";
import { Empty, Heading, Page, Tag, button, inputBox } from "@/components/learning/ui";
import { getStep } from "@/content/learning/steps";
import { getLearning, listLessons } from "@/lib/db/learning";
import { canOpenLesson, getAccess, requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Lessons", robots: { index: false, follow: false } };

export default async function LessonsPage({ searchParams }: { searchParams: Promise<{ q?: string; track?: string }> }) {
  const user = await requireRole(["student"], "/dashboard/lessons");
  const [params, lessons, learning, access] = await Promise.all([searchParams, listLessons(), getLearning(user.id), getAccess(user)]);
  const q = String(params.q ?? "").trim().toLowerCase().slice(0, 80);
  const track = params.track === "basic" || params.track === "ielts" ? params.track : "";
  const done = new Map(learning.lessons.map((item) => [item.id, item]));
  const shown = lessons.filter((lesson) => lesson.stepId.startsWith(track) && (!q || `${lesson.title} ${lesson.titleBn} ${lesson.body}`.toLowerCase().includes(q)));

  return (
    <Page>
      <Heading title="All lessons" text={`${done.size} of ${lessons.length} finished. Every lesson has Bangla and English explanations and a short quiz.`} />
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} aria-label="Search lessons" placeholder="Search, for example: articles" className={`${inputBox} max-w-xs`} />
        <select name="track" defaultValue={track} aria-label="Track" className={`${inputBox} max-w-48`}>
          <option value="">All tracks</option>
          <option value="basic">Basic English</option>
          <option value="ielts">Path to IELTS</option>
        </select>
        <button className={button}>Search</button>
      </form>
      {shown.length === 0 ? (
        <Empty>No lessons match your search.</Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((lesson, index) => {
            const result = done.get(lesson.id);
            return (
              <li key={lesson.id} className="animate-rise" style={{ animationDelay: `${Math.min(index, 11) * 45}ms` }}>
                <Link href={`/dashboard/lessons/${lesson.id}`} className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift">
                  <span className="text-xs font-semibold text-primary">{getStep(lesson.stepId)?.label}</span>
                  <span className="mt-1 font-heading font-bold text-foreground">{lesson.title}</span>
                  <span lang="bn" className="text-sm text-muted-foreground">{lesson.titleBn}</span>
                  <span className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    {result && <Tag tone="green"><CheckCircle2 className="size-3.5" />{result.score === null ? "Done" : `Best ${result.score}%`}</Tag>}
                    {lesson.free ? <Tag tone="blue">Free</Tag> : !canOpenLesson(access, lesson) && <Tag><Lock className="size-3" />Paid plan</Tag>}
                    <span className="text-xs text-muted-foreground">{lesson.minutes} min</span>
                    <Plane aria-hidden="true" className="ml-auto size-4 rotate-45 text-primary transition-transform duration-300 group-hover:translate-x-1.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}
