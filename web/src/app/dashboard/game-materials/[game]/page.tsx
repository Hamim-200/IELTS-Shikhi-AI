import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play, Plus } from "lucide-react";
import { deleteMaterialAction } from "@/app/dashboard/game-materials/actions";
import { GameTabs } from "@/components/game-materials/game-tabs";
import { ApproveAllButton, ReviewButtons } from "@/components/game-materials/review-buttons";
import { Bricks } from "@/components/game-materials/sentence-form";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, button, buttonOutline, formatDate } from "@/components/learning/ui";
import { listMaterials, type MaterialItem } from "@/lib/db/material-list";
import { reviewCounts } from "@/lib/db/material-review";
import { countOf, isMaterialGame, MATERIAL_GAMES, materialHref, materialInfo, type MaterialGame, type ReviewState } from "@/lib/games/materials";
import { modeHref } from "@/lib/games/typing/path";
import { requireRole } from "@/lib/learning/access";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ game: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  return { title: isMaterialGame(game) ? `${materialInfo[game].title} materials` : "Game materials", robots: { index: false, follow: false } };
}

const groups: { state: ReviewState; title: string; tag: string; tone: "amber" | "red" | "green" }[] = [
  { state: "waiting", title: "Waiting for approval", tag: "Waiting", tone: "amber" },
  { state: "returned", title: "Sent back", tag: "Sent back", tone: "red" },
  { state: "approved", title: "Live for students", tag: "Live", tone: "green" },
];

export default async function GameMaterialPage({ params }: Props) {
  const { game } = await params;
  if (!isMaterialGame(game)) notFound();
  const user = await requireRole(["teacher", "admin"], materialHref(game));
  const admin = user.role === "admin";
  const info = materialInfo[game];
  // Taken before reading the list: what changes after this moment needs a new look.
  const seenAt = new Date().toISOString();
  const [items, waiting] = await Promise.all([
    listMaterials(game, user),
    admin ? Promise.all(MATERIAL_GAMES.map(async (name) => [name, (await reviewCounts(name)).waiting] as const)).then(Object.fromEntries) : {},
  ]);

  return (
    <Page>
      <Heading title={`Game materials: ${info.title}`} text={info.text}>
        <Link href={info.gameHref} className={buttonOutline}><Play aria-hidden="true" className="size-4" />Open the game</Link>
        <Link href={`${materialHref(game)}/new`} className={button}><Plus aria-hidden="true" className="size-4" />{info.add}</Link>
      </Heading>
      <GameTabs current={game} waiting={waiting} />
      {items.length === 0 && <Empty>{admin ? `Teachers haven't uploaded any ${info.many} yet.` : `You haven't uploaded any ${info.many} yet. The game already has built-in ones; yours are added to them.`}</Empty>}
      {groups.map(({ state, title, tag, tone }) => {
        const list = items.filter((item) => item.state === state);
        if (!list.length) return null;
        return (
          <section key={state} aria-label={title} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold text-foreground">{title} <span className="text-sm font-medium text-muted-foreground">{countOf(game, list.length)}</span></h2>
              {admin && state === "waiting" && list.length > 1 && <ApproveAllButton game={game} seenAt={seenAt} count={list.length} />}
            </div>
            <ul className="space-y-3">
              {list.map((item) => (
                <li key={item.id} className="flex flex-wrap items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <div className="min-w-52 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {item.name}
                      {item.level && <Tag tone="blue">{item.level}</Tag>}
                      {item.nameBn && <span lang="bn" className="font-normal">{item.nameBn}</span>}
                      <Tag tone={item.demo ? "plain" : tone}>{item.demo ? "Demo" : tag}</Tag>
                    </p>
                    {item.text && <p className="mt-0.5 break-words text-sm text-muted-foreground">{item.text}</p>}
                    {state === "returned" && <p className="mt-2 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-foreground">{item.note ? `The admin wrote: ${item.note}` : "The admin sent this back without a note."}{!admin && " Change it and save, and it goes to the admin again."}</p>}
                    {item.full && <Full item={item} open={admin && state === "waiting"} />}
                    <p className="mt-1 text-xs text-muted-foreground">{admin && item.by && `By ${item.by} · `}{formatDate(item.date)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {admin && state !== "approved" && <ReviewButtons game={game} seenAt={seenAt} id={item.id} name={item.name} returned={state === "returned"} />}
                    {item.slug && state === "approved" && <Link href={modeHref("read-type", item.slug)} aria-label={`Try ${item.name}`} className={cn(buttonOutline, "h-9")}>Try</Link>}
                    <Link href={`${materialHref(game)}/${item.id}/edit`} aria-label={`Edit ${item.name}`} className={cn(buttonOutline, "h-9")}>Edit</Link>
                    <DeleteButton game={game} item={item} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Page>
  );
}

function DeleteButton({ game, item }: { game: MaterialGame; item: MaterialItem }) {
  return (
    <ActionButton
      danger
      action={deleteMaterialAction.bind(null, game, item.id)}
      confirm={{ title: `Delete "${item.name}"?`, text: `${item.state === "approved" ? "Students won't get it any more. Their XP stays. " : ""}This can't be undone.`, label: "Delete" }}
    >
      Delete
    </ActionButton>
  );
}

/** The whole passage or all sentences. */
function Full({ item, open }: { item: MaterialItem; open: boolean }) {
  const { english, bangla, words = [], questions = [], sentences = [] } = item.full!;
  return (
    <details open={open} className="mt-2 text-sm">
      <summary className="cursor-pointer font-semibold text-primary">{sentences.length ? `See all ${sentences.length} sentences` : "See the whole passage"}</summary>
      <div className="mt-2 max-w-3xl space-y-3">
        {english && <p className="whitespace-pre-line leading-relaxed">{english}</p>}
        {bangla && <p lang="bn" className="whitespace-pre-line leading-relaxed text-muted-foreground">{bangla}</p>}
        {words.length > 0 && <p className="text-muted-foreground">Key words: {words.join(", ")}</p>}
        {questions.length > 0 && <p className="text-muted-foreground">Questions: {questions.join(" ")}</p>}
        {sentences.map((sentence, i) => (
          <div key={i} className="space-y-1">
            <Bricks sentence={sentence} />
            <p lang="bn" className="text-muted-foreground">{sentence.bangla}</p>
          </div>
        ))}
      </div>
    </details>
  );
}
