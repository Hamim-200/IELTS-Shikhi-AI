import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SentenceForm } from "@/components/game-materials/sentence-form";
import { Heading, Page } from "@/components/learning/ui";
import { ExerciseForm } from "@/components/typing/exercise-form";
import { WordForm } from "@/components/word-guess/word-form";
import { getUploadedWord } from "@/lib/db/guess-words";
import { getSentenceSet } from "@/lib/db/sentence-sets";
import { getExercise } from "@/lib/db/typing-exercises";
import { isMaterialGame, materialHref, materialInfo, type MaterialGame, type Reviewed } from "@/lib/games/materials";
import { requireRole } from "@/lib/learning/access";
import { toFormValues } from "@/lib/validations/typing";

export const metadata: Metadata = { title: "Edit game materials", robots: { index: false, follow: false } };

type Found = { name: string; item: Reviewed; form: ReactNode } | null;

/** The item and its form. Teachers get only their own uploads; the admin gets everything. */
async function find(game: MaterialGame, id: string, user: { id: string; role: string }): Promise<Found> {
  if (game === "typing") {
    const item = await getExercise(id);
    if (!item || (user.role !== "admin" && (item.isDemo || item.createdBy?.id !== user.id))) return null;
    return { name: item.title, item, form: <ExerciseForm exerciseId={item.id} defaultValues={toFormValues(item)} /> };
  }
  if (game === "sentence-builder") {
    const item = await getSentenceSet(id, user);
    if (!item) return null;
    const { level, name, tip, pattern, sentences } = item;
    return { name, item, form: <SentenceForm edit={{ id: item.id, row: { level, name, tip, pattern, sentences } }} /> };
  }
  const item = await getUploadedWord(game, id, user);
  if (!item) return null;
  const { word, level, meaningBn, meaning, example, synonym, synonymBn } = item;
  return { name: word, item, form: <WordForm game={game} edit={{ id: item.id, row: { word, level, meaningBn, meaning, example, synonym, synonymBn } }} /> };
}

export default async function EditMaterialPage({ params }: { params: Promise<{ game: string; id: string }> }) {
  const { game, id } = await params;
  if (!isMaterialGame(game)) notFound();
  const user = await requireRole(["teacher", "admin"], materialHref(game));
  const found = await find(game, id, user);
  if (!found) notFound();
  const live = !found.item.review || found.item.review === "approved";
  return (
    <Page narrow={game === "typing"}>
      <Heading
        title={`Edit: ${found.name}`}
        text={user.role === "admin" ? undefined : live ? "This is live now. When you save a change, students stop getting it until the admin approves the new version." : "When you save, it goes to the admin."}
        back={{ href: materialHref(game), label: materialInfo[game].title }}
      />
      {found.item.review === "returned" && found.item.reviewNote && <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm">The admin wrote: {found.item.reviewNote}</p>}
      {found.form}
    </Page>
  );
}
