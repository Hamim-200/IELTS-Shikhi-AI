import type { Metadata } from "next";
import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { Announcement, HomeWidgets } from "@/components/learning/home-widgets";
import type { Role } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { countUsersByStatus } from "@/lib/db/users";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ photo?: string | string[] }>;

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/dashboard");
  const { photo } = await searchParams;
  const pendingApprovals = user.role === "admin" ? (await countUsersByStatus()).pending : undefined;
  const open = user.role === "admin" || user.status === "approved";
  return (
    <DashboardHome user={user} photoFailed={photo === "failed"} pendingApprovals={pendingApprovals}>
      <Announcement />
      {open && <HomeWidgets user={{ id: user.id, name: user.name, role: user.role as Role }} />}
    </DashboardHome>
  );
}
