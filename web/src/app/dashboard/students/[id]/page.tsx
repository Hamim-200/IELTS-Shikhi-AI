import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudentReport } from "@/components/learning/student-report";
import { Heading, Page } from "@/components/learning/ui";
import { listMembers, teacherStudentIds } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Student report", robots: { index: false, follow: false } };

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["teacher", "admin"], "/dashboard/students");
  if (user.role === "teacher" && !(await teacherStudentIds(user.id)).includes(id)) notFound();
  const [student] = await listMembers("student", { ids: [id] });
  if (!student) notFound();
  return (
    <Page>
      <Heading title={student.name} text={[student.email, student.phone, student.institution].filter(Boolean).join(" · ")} back={user.role === "admin" ? { href: "/dashboard/users?role=student", label: "Users" } : { href: "/dashboard/students", label: "Students" }} />
      <StudentReport userId={student.id} workHref="/dashboard/submissions" />
    </Page>
  );
}
