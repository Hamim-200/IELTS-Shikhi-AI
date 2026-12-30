import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { LiveSearch } from "@/components/learning/live-search";
import { MemberList } from "@/components/learning/member-list";
import { Heading, Page, buttonOutline } from "@/components/learning/ui";
import { countMembers, listCourses, listMembers } from "@/lib/db/classroom";
import { getLevels } from "@/lib/db/level-check";
import { requireRole } from "@/lib/learning/access";
import { memberInfo, readRole } from "@/lib/users/member-info";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Users", robots: { index: false, follow: false } };

const tabs = [
  { role: "all", label: "Everyone" },
  { role: "student", label: "Students" },
  { role: "teacher", label: "Teachers" },
] as const;

/** Keeps the chosen tab and the search in an address. */
function address(path: string, values: Record<string, string>) {
  const query = new URLSearchParams(Object.entries(values).filter(([, value]) => value)).toString();
  return query ? `${path}?${query}` : path;
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; role?: string }> }) {
  const user = await requireRole(["admin"], "/dashboard/users");
  const params = await searchParams;
  const search = String(params.q ?? "").trim().slice(0, 80);
  const role = readRole(params.role);
  const roleParam = role === "all" ? "" : role;
  const [members, found, courses] = await Promise.all([listMembers(role, { search }), countMembers(search), listCourses(user)]);
  const levels = await getLevels(members.map((member) => member.id));
  const counts = { all: found.student + found.teacher, ...found };
  const who = role === "all" ? "users" : `${role}s`;

  return (
    <Page>
      <Heading title={`${counts[role]} ${counts[role] === 1 ? (role === "all" ? "user" : role) : who}`} text="Reject an account to suspend it. You can approve it again at any time. To give a teacher students, add them both to a course.">
        {counts[role] > 0 && (["xlsx", "csv"] as const).map((format) => (
          // A plain link: Next.js would load a <Link> before anyone presses it.
          <a key={format} href={address("/api/users/export", { format, role: roleParam, q: search })} download className={buttonOutline}>
            <Download aria-hidden="true" className="size-4" />
            {format === "xlsx" ? "Download Excel" : "Download CSV"}
          </a>
        ))}
      </Heading>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Show" className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.role}
              href={address("/dashboard/users", { role: tab.role === "all" ? "" : tab.role, q: search })}
              aria-current={tab.role === role ? "page" : undefined}
              className={cn("inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors", tab.role === role ? "border-primary bg-primary text-white" : "border-border bg-card text-foreground hover:border-primary/40")}
            >
              {tab.label}
              <span className={cn("rounded-full px-2 text-xs", tab.role === role ? "bg-white/20" : "bg-muted")}>{counts[tab.role]}</span>
            </Link>
          ))}
        </nav>
        <LiveSearch q={search} />
      </div>
      <MemberList members={members} manage detail showRole={role === "all"} empty={search ? `No ${who} match your search.` : `No ${who} have registered yet.`} info={(member) => memberInfo(member, courses, levels)} />
      {members.length < counts[role] && <p className="text-center text-sm text-muted-foreground">Showing the newest {members.length}. Search to find others. The download has all {counts[role]}.</p>}
    </Page>
  );
}
