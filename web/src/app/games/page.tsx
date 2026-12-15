import type { Metadata } from "next";
import { GameCard } from "@/components/games/game-card";
import { Reveal } from "@/components/shared/reveal";
import { games, gamesPage } from "@/content/games";

export const metadata: Metadata = {
  title: "Games",
  description: gamesPage.description,
};

// The navbar and footer come from app/layout.tsx.
export default function GamesPage() {
  return (
    <main id="main-content" className="flex-1">
      {/* Dark header, so the white navbar text stays readable at the top */}
      <header className="relative overflow-hidden bg-navy pb-16 pt-28 text-white sm:pb-20 sm:pt-32">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[24px_24px] mask-[linear-gradient(to_bottom,black,transparent_80%)]" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-soft-blue">{gamesPage.eyebrow}</p>
          <h1 className="mt-3 bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            {gamesPage.title}
          </h1>
          <p className="mt-4 font-accent text-xl font-medium tracking-wide text-white/75 md:text-2xl">
            {gamesPage.description}
          </p>
        </div>
      </header>

      <section aria-label="All games" className="bg-background py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
            {games.map((game, index) => (
              <li key={game.id}>
                <Reveal delay={(index % 2) * 0.1} className="h-full">
                  <GameCard game={game} />
                </Reveal>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-muted-foreground">{gamesPage.note}</p>
        </div>
      </section>
    </main>
  );
}