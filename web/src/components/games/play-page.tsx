import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type Props = {
  title: string;
  back: { label: string; href: string };
  /** The colours of the game behind the stage. Text and buttons follow the text colour. */
  className: string;
  children: ReactNode;
};

/** The whole screen is the game: nothing else to look at. */
export function PlayPage({ title, back, className, children }: Props) {
  return (
    <main id="main-content" className={`flex-1 pb-12 pt-20 sm:pt-24 ${className}`}>
      <div className="mx-auto max-w-4xl space-y-6 px-3 sm:px-6">
        <div className="flex items-center justify-between gap-4 px-1">
          <Link href={back.href} className="inline-flex h-10 items-center gap-1.5 rounded-full text-sm font-semibold opacity-80 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {back.label}
          </Link>
          <h1 className="text-sm font-semibold opacity-80">{title}</h1>
        </div>
        <Suspense fallback={<div aria-hidden="true" className="h-[34rem] animate-pulse rounded-3xl bg-current/5" />}>{children}</Suspense>
      </div>
    </main>
  );
}
