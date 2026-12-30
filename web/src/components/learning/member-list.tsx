import Link from "next/link";
import { ApprovalActions } from "@/components/admin/approval-actions";
import { Empty, Tag, buttonOutline, formatDate } from "@/components/learning/ui";
import { UserAvatar } from "@/components/shared/user-avatar";
import { roleLabels, type AccountStatus } from "@/lib/auth/roles";
import type { Member } from "@/lib/db/classroom";

/** Student and teacher rows. The admin can also approve or suspend accounts here. */
export function MemberList({ members, manage, detail, showRole, info, empty }: { members: Member[]; manage?: boolean; detail?: boolean; showRole?: boolean; info: (member: Member) => string; empty: string }) {
  if (!members.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="space-y-3">
      {members.map((member) => (
        <li key={member.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
          <UserAvatar name={member.name} image={member.image} className="size-11" />
          <div className="min-w-52 flex-1">
            <p className="flex flex-wrap items-center gap-2 font-semibold">{member.name}{showRole && <Tag tone={member.role === "teacher" ? "blue" : "plain"}>{roleLabels[member.role]}</Tag>}{manage && <Tag tone={member.status === "approved" ? "green" : member.status === "pending" ? "amber" : "red"}>{member.status === "approved" ? "Approved" : member.status === "pending" ? "Pending" : "Not approved"}</Tag>}</p>
            <p className="text-sm text-muted-foreground">{member.email}{member.phone && ` · ${member.phone}`}</p>
            <p className="text-sm text-muted-foreground">{info(member)}{manage && ` · Joined ${formatDate(member.createdAt)}`}</p>
          </div>
          {detail && member.role === "student" && <Link href={`/dashboard/students/${member.id}`} className={`${buttonOutline} h-9`}>Open report</Link>}
          {manage && <ApprovalActions key={member.status} userId={member.id} name={member.name} status={member.status as AccountStatus} />}
        </li>
      ))}
    </ul>
  );
}
