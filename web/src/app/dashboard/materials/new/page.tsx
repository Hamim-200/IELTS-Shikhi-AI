import type { Metadata } from "next";
import { LessonForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "New lesson", robots: { index: false, follow: false } };

export default async function NewLessonPage() {
  await requireRole(["teacher", "admin"], "/dashboard/materials/new");
  return <Page narrow><Heading title="New lesson" back={{ href: "/dashboard/materials", label: "Lessons & materials" }} /><LessonForm /></Page>;
}
