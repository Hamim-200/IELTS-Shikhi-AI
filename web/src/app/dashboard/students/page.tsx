import type { Metadata } from "next";
import { MemberList, MemberSearch } from "@/components/learning/member-list";
import { Heading, Page } from "@/components/learning/ui";
import { listCourses, listMembers, teacherStudentIds } from "@/lib/db/classroom";
import { getLevels } from "@/lib/db/level-check";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Students", robots: { index: false, follow: false } };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireRole(["teacher", "admin"], "/dashboard/students");
  const admin = user.role === "admin";
  const search = String((await searchParams).q ?? "").trim().slice(0, 80);
  const [members, courses] = await Promise.all([listMembers("student", { search, ids: admin ? undefined : await teacherStudentIds(user.id) }), listCourses(user)]);
  const levels = await getLevels(members.map((member) => member.id));
  return (
    <Page>
      <Heading title={`${members.length} ${members.length === 1 ? "student" : "students"}`} text={admin ? "Reject an account to suspend it. You can approve it again at any time." : "Everyone in your courses."} />
      <MemberSearch q={search} />
      <MemberList members={members} manage={admin} detail empty={search ? "No students match your search." : admin ? "No students have registered yet." : "The admin adds students to your courses."} info={(member) => `${levels.has(member.id) ? `Level ${levels.get(member.id)} · ` : ""}${courses.filter((course) => course.studentIds.includes(member.id)).map((course) => course.title).join(", ") || "Not in a course"}`} />
    </Page>
  );
}
