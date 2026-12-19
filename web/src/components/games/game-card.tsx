import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GameArt } from "@/components/games/game-art";
import { gamesPage, type Game, type GameId } from "@/content/games";
import { cn } from "@/lib/utils";

// Colours for each game. Written out in full so Tailwind can find the class names.
const themes: Record<GameId, { card: string; title: string; art: string; ring: string }> = {
  typing: {
    card: "from-zinc-50 via-amber-50 to-amber-200",
    title: "text-[#E5432D]",
    art: "text-amber-500/30",
    ring: "focus-visible:ring-amber-400",
  },
  "word-guess": {
    card: "from-zinc-50 via-indigo-100 to-indigo-300",
    title: "text-indigo-600",
    art: "text-indigo-500/25",
    ring: "focus-visible:ring-indigo-400",
  },
  "vocab-match": {
    card: "from-zinc-50 via-emerald-50 to-teal-200",
    title: "text-teal-700",
    art: "text-teal-600/20",
    ring: "focus-visible:ring-teal-400",
  },
  "sentence-builder": {
    card: "from-zinc-50 via-rose-50 to-pink-200",
    title: "text-rose-600",
    art: "text-rose-500/25",
    ring: "focus-visible:ring-rose-400",
  },
};

// One big game card: soft gradient, coloured title, faint line drawing behind.
export function GameCard({ game }: { game: Game }) {
  const theme = themes[game.id];

  return (
    <Link
      href={`/games/${game.slug}`}
      className={cn(
        "group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-[2rem] bg-linear-to-br p-7 shadow-soft outline-none transition-shadow duration-300 hover:shadow-lift focus-visible:ring-4 sm:min-h-80 sm:p-9",
        theme.card,
        theme.ring,
      )}
    >
      {/* Background drawing */}
      <GameArt
        id={game.id}
        className={cn(
          "pointer-events-none absolute -right-8 -bottom-8 w-60 transition-transform duration-500 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:scale-105 sm:w-80",
          theme.art,
        )}
      />

      {/* Top row: status tag and arrow */}
      <div className="absolute inset-x-7 top-7 flex items-center justify-between sm:inset-x-9 sm:top-9">
        {game.playHref ? (
          <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-soft">{gamesPage.liveLabel}</span>
        ) : (
          <span className="rounded-full border border-navy/10 bg-white/70 px-3 py-1 text-xs font-semibold text-navy/70 backdrop-blur-sm">
            {gamesPage.soonLabel}
          </span>
        )}
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-white/70 text-navy shadow-soft backdrop-blur-sm transition-transform duration-300 group-hover:rotate-45"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </div>

      <div className="relative max-w-sm">
        <h2 className={cn("font-heading text-3xl font-extrabold tracking-tight sm:text-4xl", theme.title)}>
          {game.title}
        </h2>
        <p className="mt-2 text-lg font-semibold text-navy">{game.subtitle}</p>
        <p className="mt-3 text-sm text-navy/70">
          <span className="font-semibold text-navy/80">{gamesPage.benefitLabel}: </span>
          {game.benefit}
        </p>
      </div>
    </Link>
  );
}
