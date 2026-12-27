import type { Metadata } from "next";
import Link from "next/link";
import { Blocks, Keyboard, Plus, Scissors, SpellCheck, type LucideIcon } from "lucide-react";
import { GameTabs } from "@/components/game-materials/game-tabs";
import { Card, Heading, Page, Tag, button, buttonOutline } from "@/components/learning/ui";
import { reviewCounts } from "@/lib/db/material-review";
import { MATERIAL_GAMES, materialHref, materialInfo, MATERIALS_HOME, type MaterialGame } from "@/lib/games/materials";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Game materials", robots: { index: false, follow: false } };

const icons: Record<MaterialGame, LucideIcon> = { typing: Keyboard, "word-guess": SpellCheck, "vocabulary-match": Scissors, "sentence-builder": Blocks };

export default async function GameMaterialsPage() {
  const user = await requireRole(["teacher", "admin"], MATERIALS_HOME);
  const admin = user.role === "admin";
  const games = await Promise.all(MATERIAL_GAMES.map(async (game) => ({ game, counts: await reviewCounts(game, admin ? undefined : user.id) })));
  return (
    <Page>
      <Heading
        title="Game materials"
        text={admin ? "What teachers upload for the games waits here until you approve it. What you add yourself goes to students right away." : "Upload materials for all four games. The admin checks each upload, and students get it after that."}
      />
      <GameTabs waiting={admin ? Object.fromEntries(games.map(({ game, counts }) => [game, counts.waiting])) : {}} />
      <ul className="grid gap-4 md:grid-cols-2">
        {games.map(({ game, counts }) => {
          const info = materialInfo[game];
          const Icon = icons[game];
          const total = counts.waiting + counts.approved + counts.returned;
          return (
            <li key={game} className="flex">
              <Card className="flex flex-1 flex-col" title={<span className="flex items-center gap-2.5"><Icon aria-hidden="true" className="size-5 text-primary" />{info.title}</span>}>
                <p className="text-sm text-muted-foreground">{info.text}</p>
                <p className="mt-3 flex flex-wrap gap-2">
                  {total === 0 && <Tag>Nothing uploaded yet</Tag>}
                  {counts.waiting > 0 && <Tag tone="amber">{counts.waiting} waiting</Tag>}
                  {counts.returned > 0 && <Tag tone="red">{counts.returned} sent back</Tag>}
                  {counts.approved > 0 && <Tag tone="green">{counts.approved} live</Tag>}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  {admin && counts.waiting > 0 && <Link href={materialHref(game)} className={button}>Check {counts.waiting}</Link>}
                  <Link href={`${materialHref(game)}/new`} className={admin && counts.waiting > 0 ? buttonOutline : button}><Plus aria-hidden="true" className="size-4" />{info.add}</Link>
                  {!(admin && counts.waiting > 0) && <Link href={materialHref(game)} aria-label={`See all for ${info.title}`} className={buttonOutline}>See all</Link>}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
