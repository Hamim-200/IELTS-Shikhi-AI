import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { markLessonDoneAction, submitLessonAction } from "@/app/dashboard/learning-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Quiz } from "@/components/learning/questions";
import { Card, Heading, LockedNotice, Page, Prose, buttonOutline } from "@/components/learning/ui";
import { getStep } from "@/content/learning/steps";
import { getLesson, listLessons } from "@/lib/db/learning";
import { canOpenLesson, getAccess, requireRole } from "@/lib/learning/access";
import { toPublicQuestion } from "@/lib/learning/grading";

export const metadata: Metadata = { title: "Lesson", robots: { index: false, follow: false } };

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/lessons/${id}`);
  const lesson = await getLesson(id);
  if (!lesson || (user.role === "student" && !lesson.published)) notFound();
  const back = user.role === "student" ? { href: "/dashboard/lessons", label: "All lessons" } : { href: "/dashboard/materials", label: "Lessons & materials" };
  if (!canOpenLesson(await getAccess(user), lesson)) {
    return <Page narrow><Heading title={lesson.title} back={back} /><LockedNotice what="This lesson" /></Page>;
  }
  const all = await listLessons();
  const next = all[all.findIndex((item) => item.id === lesson.id) + 1];

  return (
    <Page narrow>
      <Heading title={lesson.title} back={back} text={<><span lang="bn">{lesson.titleBn}</span><span className="block text-sm">{getStep(lesson.stepId)?.label} · {lesson.minutes} minutes</span></>} />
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
      {lesson.link && <a href={lesson.link} target="_blank" rel="noopener noreferrer" className={buttonOutline}><ExternalLink className="size-4" />Open extra material</a>}
      {lesson.quiz.length > 0 ? (
        <Card title="Quick quiz"><Quiz questions={lesson.quiz.map(toPublicQuestion)} submit={submitLessonAction.bind(null, lesson.id)} /></Card>
      ) : (
        user.role === "student" && <ActionButton primary action={markLessonDoneAction.bind(null, lesson.id)}>Mark as done</ActionButton>
      )}
      {user.role === "student" && next && <Link href={`/dashboard/lessons/${next.id}`} className={buttonOutline}>Next: {next.title}<ArrowRight className="size-4" /></Link>}
    </Page>
  );
}
