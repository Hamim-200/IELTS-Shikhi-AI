import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  /** Name of the page or feature, for example "Pricing". */
  feature: string;
  /** Optional custom message. */
  message?: string;
  /** Optional back button. Goes to the homepage if not given. */
  back?: { label: string; href: string };
};

const defaultMessage =
  "This page is part of a later development phase. For now, you can explore the homepage.";

const defaultBack = { label: "Back to home", href: "/" };

// A simple honest page for features that are not built yet.
// The navbar and footer come from app/layout.tsx.
export function ComingSoonPage({ feature, message = defaultMessage, back = defaultBack }: Props) {
  return (
    <main
      id="main-content"
      className="relative flex min-h-[70vh] flex-1 flex-col items-center justify-center bg-navy px-4 pb-16 pt-28 text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_0%,rgba(49,88,200,0.35),transparent_70%)]"
      />
      <div className="glass relative w-full max-w-md p-8 text-center">
        <Logo className="mx-auto" />
        <h1 className="mt-6 font-heading text-2xl font-bold sm:text-3xl">{feature} opens soon</h1>
        <p className="mt-3 text-white/70">{message}</p>
        <Link
          href={back.href}
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-8 rounded-full bg-white px-6 font-semibold text-navy hover:bg-white/90",
          )}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {back.label}
        </Link>
      </div>
    </main>
  );
}