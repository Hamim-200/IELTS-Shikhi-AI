import { saveDailyWordAction } from "@/app/dashboard/word-of-day/actions";
import { ActionForm } from "@/components/learning/action-form";
import { inputBox } from "@/components/learning/ui";
import type { SavedWord } from "@/lib/db/daily-words";

const box = `${inputBox} mt-1.5 font-normal`;
const label = "block text-sm font-semibold text-foreground";

/** The admin adds a word, or changes one. */
export function WordForm({ word }: { word?: SavedWord }) {
  return (
    <ActionForm action={saveDailyWordAction.bind(null, word?.id ?? null)} submit={word ? "Save changes" : "Add word"} next={word && "/dashboard/word-of-day"} reset={!word}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>English word<input name="word" lang="en" required maxLength={40} autoComplete="off" autoCapitalize="none" placeholder="allocate" defaultValue={word?.word} className={box} /></label>
        <label className={label}>Bangla meaning<input name="meaningBn" lang="bn" required maxLength={100} autoComplete="off" placeholder="বরাদ্দ করা" defaultValue={word?.meaningBn} className={box} /></label>
      </div>
      <label className={label}>Sentence with the word<input name="example" lang="en" required maxLength={200} autoComplete="off" placeholder="The city allocated more money to schools." defaultValue={word?.example} className={box} /></label>
    </ActionForm>
  );
}
