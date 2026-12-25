import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { getLesson } from "@/lib/db/learning";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Edit lesson", robots: { index: false, follow: false } };

export default async function EditLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["teacher", "admin"], "/dashboard/materials");
  const lesson = await getLesson(id);
  if (!lesson || (user.role !== "admin" && lesson.createdBy?.id !== user.id)) notFound();
  return <Page narrow><Heading title="Edit lesson" back={{ href: "/dashboard/materials", label: "Lessons & materials" }} /><LessonForm lesson={lesson} /></Page>;
}
