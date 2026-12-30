import type { Course, Member } from "@/lib/db/classroom";
import type { Level } from "@/lib/level-check/types";

/** The courses a student is in, or a teacher teaches. */
export function memberCourses(member: Member, courses: Course[]) {
  return courses.filter((course) => (member.role === "teacher" ? course.teacherId === member.id : course.studentIds.includes(member.id))).map((course) => course.title).join(", ");
}

/** One line about a person: level and courses. */
export function memberInfo(member: Member, courses: Course[], levels: Map<string, Level>) {
  const own = memberCourses(member, courses);
  if (member.role === "teacher") return own ? `Teaches ${own}` : "No courses yet";
  return `${levels.has(member.id) ? `Level ${levels.get(member.id)} · ` : ""}${own || "Not in a course"}`;
}

/** The "role" in the address: one of the two roles, or everyone. */
export function readRole(value: unknown) {
  return value === "student" || value === "teacher" ? value : "all";
}
