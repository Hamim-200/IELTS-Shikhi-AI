import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LiveSearch } from "@/components/learning/live-search";
import { MemberList } from "@/components/learning/member-list";
import { Heading, Page } from "@/components/learning/ui";
import { listCourses, listMembers, teacherStudentIds } from "@/lib/db/classroom";
import { getLevels } from "@/lib/db/level-check";
import { requireRole } from "@/lib/learning/access";
import { memberInfo } from "@/lib/users/member-info";

export const metadata: Metadata = { title: "Students", robots: { index: false, follow: false } };

// A teacher's own students. The admin sees everyone under Users.
export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireRole(["teacher", "admin"], "/dashboard/students");
  if (user.role === "admin") redirect("/dashboard/users?role=student");
  const search = String((await searchParams).q ?? "").trim().slice(0, 80);
  const [members, courses] = await Promise.all([listMembers("student", { search, ids: await teacherStudentIds(user.id) }), listCourses(user)]);
  const levels = await getLevels(members.map((member) => member.id));
  return (
    <Page>
      <Heading title={`${members.length} ${members.length === 1 ? "student" : "students"}`} text="Everyone in your courses." />
      <LiveSearch q={search} />
      <MemberList members={members} detail empty={search ? "No students match your search." : "The admin adds students to your courses."} info={(member) => memberInfo(member, courses, levels)} />
    </Page>
  );
}
