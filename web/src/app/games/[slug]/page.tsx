import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoonPage } from "@/components/shared/coming-soon-page";
import { games, gamesPage, getGame } from "@/content/games";

// The slug is the last part of the web address, for example "word-guess".
type Props = { params: Promise<{ slug: string }> };

// One "opens soon" page per game that isn't built yet.
// Live games (like the Typing Speed Test) have their own folder in app/games, so they are left out here.
export function generateStaticParams() {
  const soon = games.filter((game) => !game.live).map((game) => ({ slug: game.slug }));
  // Next.js needs at least one page here, also when every game is live. This one shows "not found".
  return soon.length ? soon : [{ slug: "soon" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) return {};
  return { title: game.title, description: game.subtitle };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game || game.live) notFound();

  return <ComingSoonPage feature={game.title} message={game.soonMessage} back={gamesPage.back} />;
}
