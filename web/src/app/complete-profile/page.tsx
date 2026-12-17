import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { CompleteProfileForm } from "@/components/auth/complete-profile-form";
import { completeProfileCopy } from "@/content/auth";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Complete your profile",
  robots: { index: false, follow: false },
};

async function CompleteProfileContent() {
  const user = await requireUser("/complete-profile");
  if (user.role) redirect("/dashboard");
  return <CompleteProfileForm name={user.name} email={user.email} image={user.image ?? null} />;
}

export default function CompleteProfilePage() {
  return (
    <AuthShell
      eyebrow={completeProfileCopy.eyebrow}
      title={completeProfileCopy.title}
      description={completeProfileCopy.description}
    >
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
        <CompleteProfileContent />
      </Suspense>
    </AuthShell>
  );
}