"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveExerciseAction } from "@/app/dashboard/typing-content/actions";
import { FormField } from "@/components/auth/form-parts";
import { countWords } from "@/lib/games/typing/text";
import { exerciseFormSchema, type ExerciseFormValues } from "@/lib/validations/typing";
import { cn } from "@/lib/utils";

// Teacher form: add or edit one typing passage. Saved to MongoDB by saveExerciseAction.
// Students see it right away in Read & Type, the Daily Challenge and Write Your Own.

const box =
  "w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-foreground shadow-none outline-none transition-[background-color,border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-primary/30 focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/10 aria-invalid:border-destructive/70";

type Props = { exerciseId?: string; defaultValues: ExerciseFormValues };

function Section({ step, title, hint, children, action }: { step: number; title: string; hint?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{step}</span>
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">{title}</h2>
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/** The first error message in the form, for the toast. */
function firstError(errors: FieldErrors): string | undefined {
  for (const value of Object.values(errors)) {
    if (!value) continue;
    if (typeof value.message === "string" && value.message) return value.message;
    const nested = firstError(value as FieldErrors);
    if (nested) return nested;
  }
}

export function ExerciseForm({ exerciseId, defaultValues }: Props) {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExerciseFormValues>({ resolver: zodResolver(exerciseFormSchema), defaultValues });

  const keyWords = useFieldArray({ control, name: "keyWords" });
  const passage = useWatch({ control, name: "passage" }) ?? "";

  const onSubmit = handleSubmit(
    async (values) => {
      const result = await saveExerciseAction(exerciseId ?? null, values);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(exerciseId ? "Passage updated" : "Passage saved. Students can see it now.");
      router.push("/dashboard/typing-content");
      router.refresh();
    },
    (formErrors) => toast.error(firstError(formErrors) ?? "Please check the form."),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Section step={1} title="Title" hint="A short caption students will see.">
        <FormField id="title" label="Title" error={errors.title?.message}>
          <input id="title" {...register("title")} aria-invalid={Boolean(errors.title) || undefined} placeholder="For example: My Daily Routine" className={box} />
        </FormField>
      </Section>

      <Section step={2} title="Sample paragraph" hint="Students read this, then type it exactly. 80 to 2,000 characters.">
        <FormField id="passage" label="Paragraph (English)" error={errors.passage?.message} hint={`${countWords(passage)} words · ${passage.length} characters`}>
          <textarea id="passage" rows={7} {...register("passage")} aria-invalid={Boolean(errors.passage) || undefined} className={cn(box, "leading-relaxed")} />
        </FormField>
        <FormField id="passageBn" label="Bangla meaning of the paragraph (optional)" error={errors.passageBn?.message}>
          <textarea id="passageBn" lang="bn" rows={5} {...register("passageBn")} placeholder="অনুচ্ছেদের বাংলা অর্থ" className={cn(box, "leading-relaxed")} />
        </FormField>
      </Section>

      <Section
        step={3}
        title="Important words"
        hint="Key words from the paragraph with their Bangla meaning. Empty rows are skipped."
        action={
          keyWords.fields.length < 15 && (
            <button
              type="button"
              onClick={() => keyWords.append({ word: "", meaningBn: "" })}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold text-primary transition-colors hover:border-primary/40"
            >
              <Plus aria-hidden="true" className="size-4" />
              Add word
            </button>
          )
        }
      >
        {errors.keyWords?.message && <p className="text-sm text-destructive">{errors.keyWords.message}</p>}
        {keyWords.fields.map((field, i) => (
          <div key={field.id} className="space-y-1">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input aria-label={`Word ${i + 1}`} {...register(`keyWords.${i}.word`)} placeholder="Word" className={box} />
              <input
                aria-label={`Bangla meaning ${i + 1}`}
                lang="bn"
                {...register(`keyWords.${i}.meaningBn`)}
                aria-invalid={Boolean(errors.keyWords?.[i]?.meaningBn) || undefined}
                placeholder="বাংলা অর্থ"
                className={box}
              />
              <button
                type="button"
                onClick={() => keyWords.remove(i)}
                aria-label={`Remove word ${i + 1}`}
                className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </button>
            </div>
            {errors.keyWords?.[i]?.meaningBn?.message && <p className="text-xs text-destructive">{errors.keyWords[i]?.meaningBn?.message}</p>}
          </div>
        ))}
      </Section>

      <Section step={4} title="Writing questions (optional)" hint="Shown in Write Your Own to help students write about themselves. One question per line.">
        <FormField id="questionsText" label="Questions" error={errors.questionsText?.message}>
          <textarea
            id="questionsText"
            rows={4}
            {...register("questionsText")}
            placeholder={"What time do you wake up?\nWhat do you do in the evening?"}
            className={box}
          />
        </FormField>
      </Section>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-[filter] hover:brightness-110 disabled:opacity-70"
        >
          {isSubmitting && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {isSubmitting ? "Saving…" : exerciseId ? "Save changes" : "Save passage"}
        </button>
      </div>
    </form>
  );
}
