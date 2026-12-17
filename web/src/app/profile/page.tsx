import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";
import { profileCopy } from "@/content/auth";
import { needsProfile, requireUser } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Edit profile",
  robots: { index: false, follow: false },
};

async function ProfileContent() {
  const user = await requireUser("/profile");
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

export default function ProfilePage() {
  return (
    <main id="main-content" className="flex-1">
      <header className="bg-navy pb-12 pt-28 text-white sm:pb-14 sm:pt-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300">{profileCopy.eyebrow}</p>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{profileCopy.title}</h1>
          <p className="mt-3 text-white/70">{profileCopy.description}</p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-muted" />}>
            <ProfileContent />
          </Suspense>
        </div>
      </div>
    </main>
  );
}