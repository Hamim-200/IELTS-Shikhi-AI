import type { Metadata } from "next";
import { MemberList, MemberSearch } from "@/components/learning/member-list";
import { Heading, Page } from "@/components/learning/ui";
import { listCourses, listMembers } from "@/lib/db/classroom";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Teachers", robots: { index: false, follow: false } };

export default async function TeachersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireRole(["admin"], "/dashboard/teachers");
  const search = String((await searchParams).q ?? "").trim().slice(0, 80);
  const [members, courses] = await Promise.all([listMembers("teacher", { search }), listCourses(user)]);
  return (
    <Page>
      <Heading title={`${members.length} ${members.length === 1 ? "teacher" : "teachers"}`} text="To give a teacher students, add them both to a course." />
      <MemberSearch q={search} />
      <MemberList members={members} manage empty={search ? "No teachers match your search." : "No teachers have registered yet."} info={(member) => { const own = courses.filter((course) => course.teacherId === member.id); return own.length ? `Teaches ${own.map((course) => course.title).join(", ")}` : "No courses yet"; }} />
    </Page>
  );
}
