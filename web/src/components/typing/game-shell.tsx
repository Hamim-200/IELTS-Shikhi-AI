import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Clock3, LogIn, UserPlus } from "lucide-react";
import { gamesCopy } from "@/content/typing-games";
import { getSession } from "@/lib/auth/session";
import type { AuthUser } from "@/lib/auth/auth";
import { canPlay } from "@/lib/games/access";

// The frame of every game page (typing and Word Guess): a dark header under the site navbar, then the content.
// The navbar and footer come from app/layout.tsx.

type ShellProps = {
  title: string;
  text?: string;
  back?: { label: string; href: string };
  /** Shown next to the title on wide screens, below it on phones. */
  aside?: ReactNode;
  children: ReactNode;
};

export function GameShell({ title, text, back = gamesCopy.back, aside, children }: ShellProps) {
  return (
    <main id="main-content" className="flex-1 bg-background">
      <header className="relative overflow-hidden bg-navy pb-10 pt-28 text-white sm:pb-12 sm:pt-32">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_50%_0%,rgba(49,88,200,0.35),transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Link href={back.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {back.label}
          </Link>
          <div className={aside ? "mt-3 grid items-center gap-8 lg:grid-cols-2" : "mt-3"}>
            <div>
              <h1 className={aside ? "font-heading text-4xl font-extrabold tracking-tight sm:text-6xl" : "font-heading text-3xl font-extrabold tracking-tight sm:text-4xl"}>{title}</h1>
              {text && <p className={aside ? "mt-3 max-w-md text-lg text-white/75" : "mt-2 max-w-2xl text-white/75"}>{text}</p>}
            </div>
            {aside}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>
    </main>
  );
}

/** The signed-in player, or null. Never redirects, so the page always shows something. */
export async function getPlayer(): Promise<{ user: AuthUser | null; allowed: boolean }> {
  const session = await getSession();
  return { user: session?.user ?? null, allowed: Boolean(session && canPlay(session.user)) };
}

/** Shown instead of the game when the visitor isn't logged in or isn't approved yet. */
export function LoginCard({ next, pending, text }: { next: string; pending: boolean; text?: string }) {
  const copy = gamesCopy.login;
  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-card">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
        {pending ? <Clock3 aria-hidden="true" className="size-6" /> : <LogIn aria-hidden="true" className="size-6" />}
      </span>
      <h2 className="mt-4 font-heading text-2xl font-bold text-foreground">{pending ? "Almost there" : copy.title}</h2>
      <p className="mt-2 text-muted-foreground">{pending ? copy.pending : (text ?? copy.text)}</p>
      {!pending && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/login?next=${encodeURIComponent(next)}`}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
          >
            <LogIn aria-hidden="true" className="size-4" />
            {copy.button}
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <UserPlus aria-hidden="true" className="size-4" />
            {copy.register}
          </Link>
        </div>
      )}
    </section>
  );
}

/** Placeholder while the game loads. */
export function GameLoading() {
  return <div aria-hidden="true" className="h-96 animate-pulse rounded-3xl bg-muted" />;
}
