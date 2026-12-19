import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { ExerciseForm } from "@/components/typing/exercise-form";
import { getExercise } from "@/lib/db/typing-exercises";
import { requireContentManager } from "@/lib/games/access";
import { toFormValues } from "@/lib/validations/typing";

export const metadata: Metadata = { title: "Edit typing exercise", robots: { index: false, follow: false } };

type Props = { params: Promise<{ id: string }> };

async function EditExercise({ params }: Props) {
  const [{ id }, user] = await Promise.all([params, requireContentManager()]);
  const exercise = await getExercise(id);
  // Teachers edit only their own uploads. The admin can edit everything, including demos.
  const allowed = exercise && (user.role === "admin" || (!exercise.isDemo && exercise.createdBy?.id === user.id));
  if (!exercise || !allowed) notFound();
  return (
    <>
      <h1 className="font-heading text-2xl font-bold text-foreground">Edit: {exercise.title}</h1>
      <ExerciseForm exerciseId={exercise.id} defaultValues={toFormValues(exercise)} />
    </>
  );
}

export default function EditExercisePage(props: Props) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/dashboard/typing-content" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Typing content
      </Link>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
        <EditExercise {...props} />
      </Suspense>
    </div>
  );
}
