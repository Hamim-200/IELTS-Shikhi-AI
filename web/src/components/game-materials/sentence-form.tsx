"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addSentenceSetsAction, updateSentenceSetAction } from "@/app/dashboard/game-materials/actions";
import { SheetButtons } from "@/components/game-materials/sheet-buttons";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { materialHref } from "@/lib/games/materials";
import { readSentenceFile, sentenceSample } from "@/lib/games/sentence-builder/sentence-file";
import { FLOORS, toBricks } from "@/lib/games/sentence-builder/types";
import { levelNames, WORD_LEVELS } from "@/lib/games/word-guess/types";
import type { ActionResult } from "@/lib/learning/types";
import { MAX_SETS_PER_UPLOAD, sentenceSetSchema, type SentenceSetRow } from "@/lib/validations/sentence-set";

// Teacher form for Sentence Builder: one or more sets of five sentences, or one set to edit.
// A file only fills the form; nothing is saved before "Save".

type Row = SentenceSetRow & { key: number };
type Sentence = SentenceSetRow["sentences"][number];

const blankSentence: Sentence = { text: "", bangla: "", spare: "" };
const blank: SentenceSetRow = { level: "", name: "", tip: "", pattern: "", sentences: Array.from({ length: FLOORS }, () => blankSentence) };
const isEmpty = ({ name, tip, pattern, sentences }: SentenceSetRow) => ![name, tip, pattern, ...sentences.flatMap((item) => Object.values(item))].some((text) => text.trim());

export function SentenceForm({ edit }: { edit?: { id: string; row: SentenceSetRow } }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const nextKey = useRef(1);
  const [sets, setSets] = useState<Row[]>([{ ...(edit?.row ?? blank), key: 0 }]);
  const [errors, setErrors] = useState<Record<number, string>>({});

  const add = (list: SentenceSetRow[]) => list.map((set) => ({ ...set, key: nextKey.current++ }));
  const change = (key: number, values: Partial<SentenceSetRow>) => setSets((old) => old.map((set) => (set.key === key ? { ...set, ...values } : set)));
  const changeSentence = (set: Row, index: number, values: Partial<Sentence>) =>
    change(set.key, { sentences: set.sentences.map((item, i) => (i === index ? { ...item, ...values } : item)) });

  async function openFile(file: File) {
    const found = await readSentenceFile(file);
    const kept = sets.filter((set) => !isEmpty(set));
    const room = MAX_SETS_PER_UPLOAD - kept.length;
    setSets([...kept, ...add(found.slice(0, room))]);
    setErrors({});
    if (found.length > room) toast.warning(`Only ${MAX_SETS_PER_UPLOAD} sets fit at a time. Save these, then add the rest.`);
    else toast.success(`${found.length} ${found.length === 1 ? "set" : "sets"} read. Check the bricks, then save.`);
  }

  function save() {
    const filled = sets.filter((set) => !isEmpty(set));
    const problems: Record<number, string> = {};
    for (const set of filled) {
      const checked = sentenceSetSchema.safeParse(set);
      if (checked.success) continue;
      const { path, message } = checked.error.issues[0];
      problems[set.key] = path[0] === "sentences" && typeof path[1] === "number" ? `Sentence ${path[1] + 1}: ${message}` : message;
    }
    setErrors(problems);
    const count = Object.keys(problems).length;
    if (!filled.length) return void toast.error("Write at least one set of sentences.");
    if (count) return void toast.error(count === 1 ? "One set needs a fix." : `${count} sets need a fix.`);
    start(async () => {
      const result = await (edit ? updateSentenceSetAction(edit.id, filled[0]) : addSentenceSetsAction(filled)).catch((): ActionResult => ({ ok: false, error: "Couldn't save. Please try again." }));
      if (!result.ok) return void toast.error(result.error);
      toast.success(result.message);
      router.push(materialHref("sentence-builder"));
    });
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      {!edit && <SheetButtons onFile={openFile} sample={sentenceSample} sampleName="sentence-builder-sentences.xlsx" />}
      <p className="max-w-3xl text-sm text-muted-foreground">
        A set is one grammar pattern with {FLOORS} sentences. Every word becomes a brick. To keep words together, put a / between the bricks: They / like / playing cricket. The extra brick is a wrong word that students should leave out.
      </p>

      <ul className="space-y-4">
        {sets.map((set, index) => {
          const n = sets.length > 1 ? ` (set ${index + 1})` : "";
          return (
            <li key={set.key} className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
              <div className="flex items-start gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-[11rem_1fr]">
                  <select aria-label={`Level${n}`} value={set.level} onChange={(event) => change(set.key, { level: event.target.value })} className={inputBox}>
                    <option value="">Level</option>
                    {WORD_LEVELS.map((level) => <option key={level} value={level}>{level} · {levelNames[level]}</option>)}
                  </select>
                  <input aria-label={`Grammar name${n}`} value={set.name} onChange={(event) => change(set.key, { name: event.target.value })} placeholder="Grammar name, like: Saying what you can do" className={inputBox} />
                  <input aria-label={`Tip${n}`} value={set.tip} onChange={(event) => change(set.key, { tip: event.target.value })} placeholder="Tip, like: After can, the action stays the same." className={`${inputBox} sm:col-span-2`} />
                  <input aria-label={`Pattern${n}`} value={set.pattern} onChange={(event) => change(set.key, { pattern: event.target.value })} placeholder="Pattern (optional), like: who + can + action" className={`${inputBox} sm:col-span-2`} />
                </div>
                {sets.length > 1 && (
                  <button type="button" onClick={() => setSets((old) => old.filter((item) => item.key !== set.key))} aria-label={`Remove set ${index + 1}`} className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                )}
              </div>
              <ol className="mt-4 space-y-4 border-t border-border pt-4">
                {set.sentences.map((sentence, i) => (
                  <li key={i} className="space-y-2">
                    <div className="grid gap-2 lg:grid-cols-[1.3fr_1.3fr_0.7fr]">
                      <input aria-label={`Sentence ${i + 1}${n}`} value={sentence.text} onChange={(event) => changeSentence(set, i, { text: event.target.value })} placeholder={`Sentence ${i + 1}`} className={inputBox} />
                      <input aria-label={`Bangla ${i + 1}${n}`} lang="bn" value={sentence.bangla} onChange={(event) => changeSentence(set, i, { bangla: event.target.value })} placeholder="বাংলা" className={inputBox} />
                      <input aria-label={`Extra brick ${i + 1}${n}`} value={sentence.spare} onChange={(event) => changeSentence(set, i, { spare: event.target.value })} placeholder="Extra brick" className={inputBox} />
                    </div>
                    {sentence.text.trim() && <Bricks sentence={sentence} />}
                  </li>
                ))}
              </ol>
              {errors[set.key] && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{errors[set.key]}</p>}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-2">
        {!edit && sets.length < MAX_SETS_PER_UPLOAD && <button type="button" onClick={() => setSets((old) => [...old, ...add([blank])])} className={buttonOutline}><Plus aria-hidden="true" className="size-4" />Add another set</button>}
        <button type="submit" disabled={pending} className={button}>{pending ? "Saving…" : edit ? "Save changes" : "Save sentences"}</button>
      </div>
    </form>
  );
}

/** The bricks students will get, with the extra one crossed out. */
export function Bricks({ sentence }: { sentence: Sentence }) {
  return (
    <p className="flex flex-wrap gap-1.5 text-sm">
      {toBricks(sentence.text).map((brick, i) => <span key={i} className="rounded-md bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">{brick}</span>)}
      {sentence.spare.trim() && <span className="rounded-md bg-destructive/10 px-2 py-0.5 font-medium text-destructive line-through"><span className="sr-only">Extra brick: </span>{sentence.spare.trim()}</span>}
    </p>
  );
}
