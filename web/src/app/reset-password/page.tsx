import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-forms";
import { resetCopy } from "@/content/auth";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title={resetCopy.title}
      description={resetCopy.description}
      footer={
        <Link href="/login" className="font-semibold text-white underline underline-offset-4 hover:text-soft-blue">
          Back to log in
        </Link>
      }
    >
      {/* The form reads ?token= from the address, so it needs Suspense. */}
      <Suspense fallback={<div className="h-60" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
