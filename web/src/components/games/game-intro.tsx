import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, LogIn, UserPlus } from "lucide-react";
import { gamesPage, typingIntro, type Game } from "@/content/games";
import { getSession } from "@/lib/auth/session";
import { canPlay } from "@/lib/games/access";

// The public page of a live game (/games/typing-speed-test).
// Approved users go straight to the game in the dashboard. Everyone else sees what the game is
// and how to get in. Progress needs an account, so the game itself only runs in the dashboard.
export async function GameIntro({ game }: { game: Game & { playHref: string } }) {
  const session = await getSession();
  if (session && canPlay(session.user)) redirect(game.playHref);
  const pending = Boolean(session);
  const loginHref = `/login?next=${encodeURIComponent(game.playHref)}`;

  return (
    <main id="main-content" className="relative flex min-h-[70vh] flex-1 items-center justify-center bg-navy px-4 pb-16 pt-28 text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_0%,rgba(49,88,200,0.35),transparent_70%)]" />
      <div className="glass relative w-full max-w-xl p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-soft-blue">{typingIntro.eyebrow}</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{game.title}</h1>
        <p className="mt-2 font-accent text-xl text-white/80">{typingIntro.title}</p>
        <p className="mt-4 text-white/70">{typingIntro.description}</p>
        <ul className="mt-6 space-y-2.5 text-sm">
          {typingIntro.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-white/85">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-300" />
              {point}
            </li>
          ))}
        </ul>

        <p className="mt-7 flex items-start gap-2 text-sm text-white/70">
          {pending && <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-highlight" />}
          {pending ? typingIntro.pending : typingIntro.loggedOut}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {pending ? (
            <Link href="/dashboard" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-white/90">
              {typingIntro.dashboard}
            </Link>
          ) : (
            <>
              <Link href={loginHref} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-white/90">
                <LogIn aria-hidden="true" className="size-4" />
                {typingIntro.login}
              </Link>
              <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                <UserPlus aria-hidden="true" className="size-4" />
                {typingIntro.register}
              </Link>
            </>
          )}
        </div>
        <Link href={gamesPage.back.href} className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 hover:text-white">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {gamesPage.back.label}
        </Link>
      </div>
    </main>
  );
}
