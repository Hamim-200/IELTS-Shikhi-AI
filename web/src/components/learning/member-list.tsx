import Link from "next/link";
import { ApprovalActions } from "@/components/admin/approval-actions";
import { Empty, Tag, buttonOutline, button, formatDate, inputBox } from "@/components/learning/ui";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { AccountStatus } from "@/lib/auth/roles";
import type { Member } from "@/lib/db/classroom";

export function MemberSearch({ q }: { q: string }) {
  return <form className="flex gap-2"><input name="q" defaultValue={q} aria-label="Search by name or email" placeholder="Search by name or email" className={`${inputBox} max-w-sm`} /><button className={button}>Search</button></form>;
}

/** Student or teacher rows. The admin can also approve or suspend accounts here. */
export function MemberList({ members, manage, detail, info, empty }: { members: Member[]; manage?: boolean; detail?: boolean; info: (member: Member) => string; empty: string }) {
  if (!members.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="space-y-3">
      {members.map((member) => (
        <li key={member.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
          <UserAvatar name={member.name} image={member.image} className="size-11" />
          <div className="min-w-52 flex-1">
            <p className="flex flex-wrap items-center gap-2 font-semibold">{member.name}{manage && <Tag tone={member.status === "approved" ? "green" : member.status === "pending" ? "amber" : "red"}>{member.status === "approved" ? "Approved" : member.status === "pending" ? "Pending" : "Not approved"}</Tag>}</p>
            <p className="text-sm text-muted-foreground">{member.email}{member.phone && ` · ${member.phone}`}</p>
            <p className="text-sm text-muted-foreground">{info(member)}{manage && ` · Joined ${formatDate(member.createdAt)}`}</p>
          </div>
          {detail && <Link href={`/dashboard/students/${member.id}`} className={`${buttonOutline} h-9`}>Open report</Link>}
          {manage && <ApprovalActions key={member.status} userId={member.id} name={member.name} status={member.status as AccountStatus} />}
        </li>
      ))}
    </ul>
  );
}
