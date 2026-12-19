"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { saveExerciseAction } from "@/app/dashboard/typing-content/actions";
import { FormField } from "@/components/auth/form-parts";
import { levelLabels } from "@/content/typing-games";
import { countWords, suggestMinutes } from "@/lib/games/typing/text";
import { TYPING_CATEGORIES, TYPING_LEVELS } from "@/lib/games/typing/types";
import { BLANK, exerciseFormSchema, type ExerciseFormValues } from "@/lib/validations/typing";
import { cn } from "@/lib/utils";

// Teacher form: create or edit a typing exercise. Saved to MongoDB by saveExerciseAction.

const box =
  "w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-foreground shadow-none outline-none transition-[background-color,border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-primary/30 focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/10 aria-invalid:border-destructive/70";

type Props = { exerciseId?: string; defaultValues: ExerciseFormValues };

function Section({ title, hint, children, action }: { title: string; hint?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">{title}</h2>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold text-primary transition-colors hover:border-primary/40">
      <Plus aria-hidden="true" className="size-4" />
      {label}
    </button>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
      <Trash2 aria-hidden="true" className="size-4" />
    </button>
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
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ExerciseFormValues>({ resolver: zodResolver(exerciseFormSchema), defaultValues });

  const vocabulary = useFieldArray({ control, name: "vocabulary" });
  const expressions = useFieldArray({ control, name: "expressions" });
  const completions = useFieldArray({ control, name: "completions" });
  const passage = useWatch({ control, name: "passage" }) ?? "";

  const onSubmit = handleSubmit(
    async (values) => {
      const result = await saveExerciseAction(exerciseId ?? null, values);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(exerciseId ? "Exercise updated" : values.status === "published" ? "Exercise published. Students can see it now." : "Draft saved");
      router.push("/dashboard/typing-content");
      router.refresh();
    },
    (formErrors) => toast.error(firstError(formErrors) ?? "Please check the form."),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Section title="Basics" hint="Title, category, level and how long it takes.">
        <FormField id="title" label="Exercise title" error={errors.title?.message}>
          <input id="title" {...register("title")} aria-invalid={Boolean(errors.title) || undefined} placeholder="For example: My Daily Routine" className={box} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="category" label="Category" error={errors.category?.message}>
            <select id="category" {...register("category")} className={box}>
              {TYPING_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </FormField>
          <FormField id="subcategory" label="Subcategory (optional)" error={errors.subcategory?.message}>
            <input id="subcategory" {...register("subcategory")} placeholder="For example: Part 1: Work and study" className={box} />
          </FormField>
          <FormField id="level" label="Difficulty level" error={errors.level?.message}>
            <select id="level" {...register("level")} className={box}>
              {TYPING_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {levelLabels[level].label} ({levelLabels[level].cefr})
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="estimatedMinutes" label="Estimated time (minutes)" error={errors.estimatedMinutes?.message}>
            <div className="flex gap-2">
              <input id="estimatedMinutes" type="number" min={1} max={60} {...register("estimatedMinutes", { valueAsNumber: true })} className={box} />
              <button
                type="button"
                onClick={() => setValue("estimatedMinutes", suggestMinutes(passage), { shouldValidate: true })}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-semibold text-primary hover:border-primary/40"
              >
                <Wand2 aria-hidden="true" className="size-4" />
                Suggest
              </button>
            </div>
          </FormField>
        </div>
        <fieldset>
          <legend className="text-[13px] font-semibold text-foreground/90">Visible to students?</legend>
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="radio" value="published" {...register("status")} className="accent-primary" /> Published (in the student path)
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="radio" value="draft" {...register("status")} className="accent-primary" /> Draft (only you see it)
            </label>
          </div>
        </fieldset>
      </Section>

      <Section title="Sample paragraph" hint="Students read this, then type it exactly. 80 to 2,000 characters.">
        <FormField id="passage" label="Sample paragraph or sentences" error={errors.passage?.message} hint={`${countWords(passage)} words · ${passage.length} characters`}>
          <textarea id="passage" rows={7} {...register("passage")} aria-invalid={Boolean(errors.passage) || undefined} className={cn(box, "leading-relaxed")} />
        </FormField>
        <FormField id="instructions" label="Typing instructions (optional)" error={errors.instructions?.message}>
          <textarea id="instructions" rows={2} {...register("instructions")} placeholder="For example: Watch the commas in lists." className={box} />
        </FormField>
      </Section>

      <Section title="Learning" hint="One item per line.">
        <div className="grid gap-4 lg:grid-cols-2">
          <FormField id="objectivesText" label="Learning objectives" error={errors.objectivesText?.message}>
            <textarea id="objectivesText" rows={4} {...register("objectivesText")} placeholder={"Describe a daily routine\nUse frequency adverbs"} className={box} />
          </FormField>
          <FormField id="grammarTipsText" label="Grammar tips" error={errors.grammarTipsText?.message}>
            <textarea id="grammarTipsText" rows={4} {...register("grammarTipsText")} placeholder={"Put \"always\" before the main verb: I always wake up at 6."} className={box} />
          </FormField>
        </div>
      </Section>

      <Section
        title="Vocabulary"
        hint="3 to 20 words. Bangla meaning is optional. These words are also the Vocabulary Challenge."
        action={vocabulary.fields.length < 20 && <AddButton label="Add word" onClick={() => vocabulary.append({ word: "", meaningEn: "", meaningBn: "", example: "" })} />}
      >
        {errors.vocabulary?.root?.message && <p className="text-sm text-destructive">{errors.vocabulary.root.message}</p>}
        {errors.vocabulary?.message && <p className="text-sm text-destructive">{errors.vocabulary.message}</p>}
        {vocabulary.fields.map((field, i) => (
          <div key={field.id} className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[1fr_1.4fr_1fr_auto]">
            <input aria-label={`Word ${i + 1}`} {...register(`vocabulary.${i}.word`)} aria-invalid={Boolean(errors.vocabulary?.[i]?.word) || undefined} placeholder="Word" className={box} />
            <input aria-label={`English meaning ${i + 1}`} {...register(`vocabulary.${i}.meaningEn`)} aria-invalid={Boolean(errors.vocabulary?.[i]?.meaningEn) || undefined} placeholder="English meaning" className={box} />
            <input aria-label={`Bangla meaning ${i + 1}`} {...register(`vocabulary.${i}.meaningBn`)} placeholder="বাংলা অর্থ (optional)" className={box} />
            <RemoveButton label={`Remove word ${i + 1}`} onClick={() => vocabulary.remove(i)} />
            <input aria-label={`Example ${i + 1}`} {...register(`vocabulary.${i}.example`)} placeholder="Example sentence (optional)" className={cn(box, "sm:col-span-3")} />
          </div>
        ))}
      </Section>

      <Section
        title="Useful expressions (optional)"
        action={expressions.fields.length < 10 && <AddButton label="Add expression" onClick={() => expressions.append({ phrase: "", meaningEn: "", meaningBn: "" })} />}
      >
        {expressions.fields.length === 0 && <p className="text-sm text-muted-foreground">No expressions yet.</p>}
        {expressions.fields.map((field, i) => (
          <div key={field.id} className="grid gap-2 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
            <input aria-label={`Expression ${i + 1}`} {...register(`expressions.${i}.phrase`)} aria-invalid={Boolean(errors.expressions?.[i]?.phrase) || undefined} placeholder="I usually ..." className={box} />
            <input aria-label={`Expression meaning ${i + 1}`} {...register(`expressions.${i}.meaningEn`)} placeholder="When to use it (optional)" className={box} />
            <input aria-label={`Expression Bangla ${i + 1}`} {...register(`expressions.${i}.meaningBn`)} placeholder="বাংলা (optional)" className={box} />
            <RemoveButton label={`Remove expression ${i + 1}`} onClick={() => expressions.remove(i)} />
          </div>
        ))}
      </Section>

      <Section
        title="Sentence completion (optional)"
        hint={`Write ${BLANK} where the missing word goes. Other right answers go after the answer, separated by commas.`}
        action={completions.fields.length < 15 && <AddButton label="Add sentence" onClick={() => completions.append({ sentence: "", answer: "", alternativesText: "" })} />}
      >
        {completions.fields.length === 0 && <p className="text-sm text-muted-foreground">No sentences yet. Sentence Completion is hidden for this exercise until you add some.</p>}
        {completions.fields.map((field, i) => (
          <div key={field.id} className="space-y-1">
            <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]">
              <input aria-label={`Sentence ${i + 1}`} {...register(`completions.${i}.sentence`)} aria-invalid={Boolean(errors.completions?.[i]?.sentence) || undefined} placeholder={`I ${BLANK} up at 6 every day.`} className={box} />
              <input aria-label={`Answer ${i + 1}`} {...register(`completions.${i}.answer`)} aria-invalid={Boolean(errors.completions?.[i]?.answer) || undefined} placeholder="wake" className={box} />
              <input aria-label={`Other answers ${i + 1}`} {...register(`completions.${i}.alternativesText`)} placeholder="Other answers (optional)" className={box} />
              <RemoveButton label={`Remove sentence ${i + 1}`} onClick={() => completions.remove(i)} />
            </div>
            {errors.completions?.[i]?.sentence?.message && <p className="text-xs text-destructive">{errors.completions[i]?.sentence?.message}</p>}
          </div>
        ))}
      </Section>

      <Section title="Follow-up writing challenge" hint="After typing, students write their own version and get an AI review.">
        <FormField id="writingPrompt" label="Writing task" error={errors.writingPrompt?.message}>
          <textarea id="writingPrompt" rows={3} {...register("writingPrompt")} placeholder="Now describe your own daily routine. Say what you do in the morning, afternoon and evening." className={box} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <FormField id="writingMinWords" label="Minimum words" error={errors.writingMinWords?.message}>
            <input id="writingMinWords" type="number" min={20} max={400} {...register("writingMinWords", { valueAsNumber: true })} className={box} />
          </FormField>
          <FormField id="writingHintsText" label="Hints (one per line)" error={errors.writingHintsText?.message}>
            <textarea id="writingHintsText" rows={3} {...register("writingHintsText")} className={box} />
          </FormField>
        </div>
      </Section>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-[filter] hover:brightness-110 disabled:opacity-70"
        >
          {isSubmitting && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {isSubmitting ? "Saving…" : exerciseId ? "Save changes" : "Save exercise"}
        </button>
      </div>
    </form>
  );
}
