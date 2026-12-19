import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GameIntro } from "@/components/games/game-intro";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";
import { games, gamesPage, getGame } from "@/content/games";

// The slug is the last part of the web address, for example "word-guess".
type Props = { params: Promise<{ slug: string }> };

// Build one page per game ahead of time (/games/typing-speed-test, ...).
export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) return {};
  return { title: game.title, description: game.subtitle };
}

// Each game gets its own page. Until a game is built, its page says it opens soon.
// A live game (with playHref) shows GameIntro instead.
export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();

  // A live game: logged-in, approved users go to it; others see how to get in.
  if (game.playHref) {
    const live = { ...game, playHref: game.playHref };
    return (
      <Suspense fallback={<main className="min-h-[70vh] flex-1 bg-navy" />}>
        <GameIntro game={live} />
      </Suspense>
    );
  }

  return (
    <ComingSoonPage
      feature={game.title}
      message={game.soonMessage}
      back={gamesPage.back}
    />
  );
}
