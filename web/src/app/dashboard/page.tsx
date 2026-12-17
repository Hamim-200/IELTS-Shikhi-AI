import type { Metadata } from "next";
import { DashboardHome } from "@/components/dashboard/dashboard-home";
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
  return <DashboardHome user={user} photoFailed={photo === "failed"} pendingApprovals={pendingApprovals} />;
}
