import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SentenceForm } from "@/components/game-materials/sentence-form";
import { Heading, Page } from "@/components/learning/ui";
import { ExerciseForm } from "@/components/typing/exercise-form";
import { WordForm } from "@/components/word-guess/word-form";
import { isMaterialGame, materialHref, materialInfo } from "@/lib/games/materials";
import { requireRole } from "@/lib/learning/access";
import { toFormValues } from "@/lib/validations/typing";

export const metadata: Metadata = { title: "Add game materials", robots: { index: false, follow: false } };

export default async function NewMaterialPage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isMaterialGame(game)) notFound();
  const user = await requireRole(["teacher", "admin"], `${materialHref(game)}/new`);
  const info = materialInfo[game];
  const how = game === "typing" ? "Write the passage and its Bangla meaning, then save." : "Type them in, or fill the form from an Excel or CSV file. Check everything, then save.";
  return (
    <Page narrow={game === "typing"}>
      <Heading title={`${info.title}: ${info.add.toLowerCase()}`} text={`${how} ${user.role === "admin" ? "Students get it right away." : "Students get it after the admin approves it."}`} back={{ href: materialHref(game), label: info.title }} />
      {game === "typing" ? <ExerciseForm defaultValues={toFormValues()} /> : game === "sentence-builder" ? <SentenceForm /> : <WordForm game={game} />}
    </Page>
  );
}
