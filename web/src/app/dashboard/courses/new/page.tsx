import type { Metadata } from "next";
import { CourseForm } from "@/components/learning/manage-forms";
import { Heading, Page } from "@/components/learning/ui";
import { listMembers } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "New course", robots: { index: false, follow: false } };

export default async function NewCoursePage() {
  await requireRole(["admin"], "/dashboard/courses/new");
  const [teachers, students] = await Promise.all([listMembers("teacher", { approved: true }), listMembers("student", { approved: true })]);
  return <Page narrow><Heading title="New course" back={{ href: "/dashboard/courses", label: "Courses" }} /><CourseForm teachers={teachers} students={students} /></Page>;
}
