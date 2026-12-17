import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";
import { needsProfile, requireUser } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Edit profile",
  robots: { index: false, follow: false },
};

async function ProfileContent() {
  const user = await requireUser("/dashboard/profile");
  if (needsProfile(user)) redirect("/complete-profile");
  return (
    <ProfileForm
      user={{
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: user.role as Role,
        phone: user.phone ?? null,
        institution: user.institution ?? null,
      }}
    />
  );
}

export default function DashboardProfilePage() {
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-muted" />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
