import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { loginCopy } from "@/content/auth";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to IELTS Shikhi AI.",
};

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow={loginCopy.eyebrow}
      title={loginCopy.title}
      description={
        <>
          {loginCopy.noAccount}{" "}
          <Link href="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      {/* The form reads ?next= and ?error= from the address, so it needs its own Suspense. */}
      <Suspense fallback={<div className="h-80" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}