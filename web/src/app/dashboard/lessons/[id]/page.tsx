import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Plane } from "lucide-react";
import { LessonPlayer } from "@/components/learning/lesson/lesson-player";
import { Card, Heading, LockedNotice, Page, Prose, buttonOutline } from "@/components/learning/ui";
import { getStep } from "@/content/learning/steps";
import { getLesson, listLessons } from "@/lib/db/learning";
import { canOpenLesson, getAccess, requireRole } from "@/lib/learning/access";
import { toPublicQuestion } from "@/lib/learning/grading";

export const metadata: Metadata = { title: "Lesson", robots: { index: false, follow: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ view?: string }> };

export default async function LessonPage({ params, searchParams }: Props) {
  const [{ id }, { view }] = await Promise.all([params, searchParams]);
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/lessons/${id}`);
  const lesson = await getLesson(id);
  if (!lesson || (user.role === "student" && !lesson.published)) notFound();
  const back = user.role === "student" ? { href: "/dashboard/lessons", label: "All lessons" } : { href: "/dashboard/materials", label: "Lessons & materials" };
  if (!canOpenLesson(await getAccess(user), lesson)) {
    return <Page narrow><Heading title={lesson.title} back={back} /><LockedNotice what="This lesson" /></Page>;
  }

  // The plain page is for reading again quickly, printing, or anyone who prefers it.
  if (view === "page") {
    return (
      <Page narrow>
        <Heading title={lesson.title} back={back} text={<><span lang="bn">{lesson.titleBn}</span><span className="block text-sm">{getStep(lesson.stepId)?.label} · {lesson.minutes} minutes</span></>}>
          <Link href={`/dashboard/lessons/${lesson.id}`} className={buttonOutline}><Plane aria-hidden="true" className="size-4" />Interactive lesson</Link>
        </Heading>
        <Card><Prose text={lesson.body} /></Card>
        {lesson.bodyBn && <Card title={<span lang="bn">বাংলায় ব্যাখ্যা</span>}><Prose text={lesson.bodyBn} lang="bn" /></Card>}
        {lesson.mistakes.length > 0 && (
          <Card title="Common mistakes">
            <ul className="space-y-4">
              {lesson.mistakes.map((item) => (
                <li key={item.wrong}>
                  <p className="text-destructive"><span className="font-semibold">Avoid:</span> <s>{item.wrong}</s></p>
                  <p className="text-success"><span className="font-semibold">Better:</span> {item.right}</p>
                  {item.whyBn && <p lang="bn" className="text-sm text-muted-foreground">{item.whyBn}</p>}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </Page>
    );
  }

  const all = await listLessons();
  const next = all[all.findIndex((item) => item.id === lesson.id) + 1];
  const { title, titleBn, minutes, body, bodyBn, mistakes, link, quiz } = lesson;
  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-20 sm:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-primary">
        <Link href={back.href} className="inline-flex items-center gap-1.5 hover:underline"><ArrowLeft aria-hidden="true" className="size-4" />{back.label}</Link>
        <Link href={`/dashboard/lessons/${lesson.id}?view=page`} className="inline-flex items-center gap-1.5 hover:underline"><FileText aria-hidden="true" className="size-4" />Read as a page</Link>
      </div>
      <LessonPlayer key={lesson.id} lesson={{ id: lesson.id, title, titleBn, minutes, body, bodyBn, mistakes, link, quiz: quiz.map(toPublicQuestion) }} next={user.role === "student" && next ? { href: `/dashboard/lessons/${next.id}`, title: next.title } : null} />
    </div>
  );
}
