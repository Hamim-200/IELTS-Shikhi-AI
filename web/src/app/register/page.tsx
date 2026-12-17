import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { RegisterForm } from "@/components/auth/register-form";
import { registerCopy } from "@/content/auth";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Register as a student or teacher on IELTS Shikhi AI.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title={registerCopy.title}
      description={registerCopy.description}
      footer={
        <>
          {registerCopy.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-white underline underline-offset-4 hover:text-soft-blue">
            Log in
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <RegisterForm />
    </AuthShell>
  );
}