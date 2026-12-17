import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { Logo } from "@/components/layout/logo";

type Props = {
  children: ReactNode;
  title: string;
  /** A short line under the title. */
  description?: ReactNode;
  /** Under the form, usually "Already have an account? Log in". */
  footer?: ReactNode;
};

// Full-screen dark page for register, login and complete-profile (no site navbar or footer).
// Text and picture on the left (1024px and up), a plain form on the right.
// The "dark" class switches the colour tokens, so the form parts turn dark automatically.
// On a laptop the page itself never scrolls; if the form is taller than the screen,
// only the form side scrolls.
export function AuthShell({ children, title, description, footer }: Props) {
  return (
    <main
      id="main-content"
      className="dark relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-navy text-foreground lg:h-dvh lg:max-h-dvh"
    >
      {/* Soft blue glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_40%_at_12%_10%,rgba(49,88,200,0.35),transparent_70%),radial-gradient(40%_45%_at_95%_100%,rgba(45,212,191,0.12),transparent_70%)]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl shrink-0 items-center justify-between px-5 py-4 sm:px-8">
        <Logo />
        <Link
          href="/"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-white/60 outline-none transition-colors hover:text-white focus-visible:text-white focus-visible:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-0.5" />
          Back to home
        </Link>
      </header>

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 lg:min-h-0 lg:grid-cols-2 lg:gap-12">
        <AuthShowcase />

        <div className="flex min-h-0 flex-col lg:overflow-y-auto">
          <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pb-10 pt-4 sm:px-8 lg:py-6">
            <h1 className="text-center font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 text-center text-sm text-white/60">{description}</p>}
            <div className="mt-7">{children}</div>
            {footer && <p className="mt-6 text-center text-sm text-white/60">{footer}</p>}
          </div>
        </div>
      </div>
    </main>
  );
}