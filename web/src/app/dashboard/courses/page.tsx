import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteCourseAction } from "@/app/dashboard/manage-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, button, buttonOutline } from "@/components/learning/ui";
import { listCourses } from "@/lib/db/classroom";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Courses", robots: { index: false, follow: false } };

export default async function CoursesPage() {
  const user = await requireRole(["teacher", "admin"], "/dashboard/courses");
  const admin = user.role === "admin";
  const courses = await listCourses(user);
  const people = await getPeople(courses.map((course) => course.teacherId));
  return (
    <Page>
      <Heading title={admin ? "Courses" : "Courses you teach"} text="A course connects one teacher with a group of students.">
        {admin && <Link href="/dashboard/courses/new" className={button}><Plus className="size-4" />New course</Link>}
      </Heading>
      {courses.length === 0 && <Empty>{admin ? "No courses yet. Create one to give a teacher some students." : "The admin hasn't given you a course yet."}</Empty>}
      <ul className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => (
          <li key={course._id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3"><h2 className="font-heading font-bold">{course.title}</h2><Tag tone={course.active ? "green" : "plain"}>{course.active ? "Active" : "Finished"}</Tag></div>
            <p className="text-sm text-muted-foreground">{course.track === "basic" ? "Basic English" : "Path to IELTS"} · {course.studentIds.length} {course.studentIds.length === 1 ? "student" : "students"}{admin && ` · ${people.get(course.teacherId)?.name ?? "No teacher"}`}</p>
            {course.description && <p className="mt-2 text-sm">{course.description}</p>}
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              {admin ? (
                <>
                  <Link href={`/dashboard/courses/${course._id}`} className={`${buttonOutline} h-9`}>Edit</Link>
                  <ActionButton danger action={deleteCourseAction.bind(null, course._id)} confirm={{ title: "Delete this course?", text: `"${course.title}" and its schedule will be removed. Student results stay.`, label: "Delete" }}>Delete</ActionButton>
                </>
              ) : (
                <>
                  <Link href="/dashboard/students" className={`${buttonOutline} h-9`}>Students</Link>
                  <Link href="/dashboard/schedule" className={`${buttonOutline} h-9`}>Schedule</Link>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}
