import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { getCourse, listMembers } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Edit course", robots: { index: false, follow: false } };

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"], "/dashboard/courses");
  const [course, teachers, students] = await Promise.all([getCourse(id), listMembers("teacher", { approved: true }), listMembers("student", { approved: true })]);
  if (!course) notFound();
  return <Page narrow><Heading title="Edit course" back={{ href: "/dashboard/courses", label: "Courses" }} /><CourseForm course={course} teachers={teachers} students={students} /></Page>;
}
