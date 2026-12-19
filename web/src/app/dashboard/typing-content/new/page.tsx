import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { ExerciseForm } from "@/components/typing/exercise-form";
import { requireContentManager } from "@/lib/games/access";
import { toFormValues } from "@/lib/validations/typing";

export const metadata: Metadata = { title: "New typing exercise", robots: { index: false, follow: false } };

async function NewExercise() {
  await requireContentManager();
  return <ExerciseForm defaultValues={toFormValues()} />;
}

export default function NewExercisePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/dashboard/typing-content" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Typing content
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">New typing exercise</h1>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
        <NewExercise />
      </Suspense>
    </div>
  );
}
