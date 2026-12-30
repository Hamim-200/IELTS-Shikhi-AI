import { roleLabels } from "@/lib/auth/roles";
import { listCourses, listMembers } from "@/lib/db/classroom";
import { getLevels } from "@/lib/db/level-check";
import { actionUser } from "@/lib/learning/access";
import { toCsv, toXlsx } from "@/lib/sheets/write-table";
import { memberCourses, readRole } from "@/lib/users/member-info";

// The admin's download of students and teachers, as Excel or CSV. It follows the tab and the search on the Users page.
// Contact details only: nothing about passwords or logins.

const statusLabels: Record<string, string> = { approved: "Approved", pending: "Pending", rejected: "Not approved" };
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }); // 2026-12-30, which sorts correctly

export async function GET(request: Request) {
  const user = await actionUser(["admin"]);
  if (!user) return new Response("Not found", { status: 404 });

  const params = new URL(request.url).searchParams;
  const role = readRole(params.get("role"));
  const search = (params.get("q") ?? "").trim().slice(0, 80);
  const [members, courses] = await Promise.all([listMembers(role, { search, everyone: true }), listCourses(user)]);
  const levels = await getLevels(members.map((member) => member.id));

  const rows = [
    ["Name", "Role", "Email", "Phone", "Institution", "Status", "Level", "Courses", "Joined"],
    ...members.map((member) => [member.name, roleLabels[member.role], member.email, member.phone, member.institution, statusLabels[member.status] ?? member.status, levels.get(member.id) ?? "", memberCourses(member, courses), day.format(member.createdAt)]),
  ];

  const excel = params.get("format") !== "csv";
  const name = role === "all" ? "users" : `${role}s`;
  return new Response(excel ? new Uint8Array(toXlsx("Users", rows)) : toCsv(rows), {
    headers: {
      "Content-Type": excel ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ielts-shikhi-${name}-${day.format(new Date())}.${excel ? "xlsx" : "csv"}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
