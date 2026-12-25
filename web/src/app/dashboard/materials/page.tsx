import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteLessonAction } from "@/app/dashboard/manage-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Heading, Page, Tag, button, buttonOutline } from "@/components/learning/ui";
import { getStep, steps } from "@/content/learning/steps";
import { listLessons } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Lessons & materials", robots: { index: false, follow: false } };

export default async function MaterialsPage() {
  const user = await requireRole(["teacher", "admin"], "/dashboard/materials");
  const order = new Map(steps.map((step, index) => [step.id, index]));
  // Teachers see published lessons and their own drafts.
  const lessons = (await listLessons({ all: true }))
    .filter((lesson) => user.role === "admin" || lesson.published || lesson.createdBy?.id === user.id)
    .sort((a, b) => (order.get(a.stepId) ?? 99) - (order.get(b.stepId) ?? 99) || a.order - b.order);
  return (
    <Page>
      <Heading title={`${lessons.length} lessons`} text={user.role === "admin" ? "You can edit every lesson." : "Built-in lessons are read-only. You can edit your own."}>
        <Link href="/dashboard/materials/new" className={button}><Plus className="size-4" />New lesson</Link>
      </Heading>
      <ul className="space-y-3">
        {lessons.map((lesson) => {
          const mine = user.role === "admin" || lesson.createdBy?.id === user.id;
          return (
            <li key={lesson.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
              <div className="min-w-60 flex-1">
                <p className="font-semibold">{lesson.title}</p>
                <p className="text-sm text-muted-foreground">{getStep(lesson.stepId)?.label} · {lesson.quiz.length} quiz questions · {lesson.createdBy ? `by ${lesson.createdBy.name}` : "built-in"}</p>
              </div>
              {!lesson.published && <Tag tone="amber">Draft</Tag>}
              {lesson.free && <Tag tone="blue">Free</Tag>}
              <Link href={`/dashboard/lessons/${lesson.id}`} className={`${buttonOutline} h-9`}>View</Link>
              {mine && <Link href={`/dashboard/materials/${lesson.id}`} className={`${buttonOutline} h-9`}>Edit</Link>}
              {mine && <ActionButton danger action={deleteLessonAction.bind(null, lesson.id)} confirm={{ title: "Delete this lesson?", text: `"${lesson.title}" will be removed for all students. This can't be undone.`, label: "Delete" }}>Delete</ActionButton>}
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
