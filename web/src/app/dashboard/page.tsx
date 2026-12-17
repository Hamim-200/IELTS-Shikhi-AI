import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { needsProfile, requireUser } from "@/lib/auth/session";
import { countUsersByStatus } from "@/lib/db/users";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ photo?: string | string[] }>;

async function DashboardContent({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/dashboard");
  if (needsProfile(user)) redirect("/complete-profile");
  const { photo } = await searchParams;
  const pendingApprovals = user.role === "admin" ? (await countUsersByStatus()).pending : undefined;
  return <DashboardPlaceholder user={user} photoFailed={photo === "failed"} pendingApprovals={pendingApprovals} />;
}

function DashboardSkeleton() {
  return (
    <>
      <div className="h-60 bg-navy sm:h-64" />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      </div>
    </>
  );
}

export default function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main id="main-content" className="min-h-dvh flex-1 bg-background">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}