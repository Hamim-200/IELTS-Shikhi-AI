"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, FileUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addWordsAction, updateWordAction } from "@/app/dashboard/word-content/actions";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { MAX_LETTERS, MIN_LETTERS, WORD_LEVELS, levelNames } from "@/lib/games/word-guess/types";
import { readWordFile, sampleFile } from "@/lib/games/word-guess/word-file";
import type { ActionResult } from "@/lib/learning/types";
import { SheetError } from "@/lib/sheets/workbook";
import { MAX_WORDS_PER_UPLOAD, wordSchema, type WordRow } from "@/lib/validations/word-guess";

// Teacher form: add many words, or edit one. A file only fills the rows; nothing is saved before "Save".

type Row = WordRow & { key: number };
type Props = { edit?: { id: string; row: WordRow } };

const blank: WordRow = { word: "", level: "", meaningBn: "", meaning: "", example: "", synonym: "", synonymBn: "" };
const isEmpty = ({ word, meaningBn, meaning, example, synonym, synonymBn }: WordRow) => ![word, meaningBn, meaning, example, synonym, synonymBn].some((text) => text.trim());

export function WordForm({ edit }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const nextKey = useRef(3);
  const file = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>(() => (edit ? [{ ...edit.row, key: 0 }] : [0, 1, 2].map((key) => ({ ...blank, key }))));
  const [errors, setErrors] = useState<Record<number, string>>({});

  const add = (list: WordRow[]) => list.map((row) => ({ ...row, key: nextKey.current++ }));
  const change = (key: number, values: Partial<WordRow>) => setRows((old) => old.map((row) => (row.key === key ? { ...row, ...values } : row)));

  async function openFile(input: File) {
    try {
      const found = await readWordFile(input);
      const kept = rows.filter((row) => !isEmpty(row));
      const room = MAX_WORDS_PER_UPLOAD - kept.length;
      setRows([...kept, ...add(found.slice(0, room))]);
      setErrors({});
      if (found.length > room) toast.warning(`Only ${MAX_WORDS_PER_UPLOAD} words fit at a time. Save these, then add the rest.`);
      else toast.success(`${found.length} ${found.length === 1 ? "word" : "words"} read. Check them, then save.`);
    } catch (error) {
      if (!(error instanceof SheetError)) console.error(error);
      toast.error(error instanceof SheetError ? error.message : "We couldn't open this file. Save it again as .xlsx and try once more.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([sampleFile()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "word-guess-words.xlsx";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function save() {
    const filled = rows.filter((row) => !isEmpty(row));
    const problems: Record<number, string> = {};
    const seen = new Set<string>();
    for (const row of filled) {
      const checked = wordSchema.safeParse(row);
      if (!checked.success) problems[row.key] = checked.error.issues[0].message;
      else if (seen.has(checked.data.word)) problems[row.key] = "This word is in the list twice.";
      else seen.add(checked.data.word);
    }
    setErrors(problems);
    const count = Object.keys(problems).length;
    if (!filled.length) return void toast.error("Add at least one word.");
    if (count) return void toast.error(count === 1 ? "One word needs a fix." : `${count} words need a fix.`);
    start(async () => {
      const result = await (edit ? updateWordAction(edit.id, filled[0]) : addWordsAction(filled)).catch((): ActionResult => ({ ok: false, error: "Couldn't save. Please try again." }));
      if (!result.ok) return void toast.error(result.error);
      toast.success(result.message);
      router.push("/dashboard/word-content");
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
      {!edit && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => file.current?.click()} className={buttonOutline}><FileUp aria-hidden="true" className="size-4" />Upload Excel or CSV</button>
          <button type="button" onClick={download} className={buttonOutline}><Download aria-hidden="true" className="size-4" />Get an example file</button>
          <input
            ref={file}
            type="file"
            accept=".xlsx,.csv"
            aria-label="Word file"
            className="hidden"
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              event.target.value = "";
              if (chosen) void openFile(chosen);
            }}
          />
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        Use single words with {MIN_LETTERS} to {MAX_LETTERS} letters. Students see the Bangla meaning as the clue. The rest is optional, but an example with the word in it and a synonym make the learning sessions better.
      </p>

      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.key} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-start gap-2">
              <div className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr]">
                <input aria-label={`Word ${index + 1}`} aria-invalid={row.key in errors || undefined} value={row.word} onChange={(event) => change(row.key, { word: event.target.value })} placeholder="Word" autoCapitalize="none" className={inputBox} />
                <select aria-label={`Level of word ${index + 1}`} value={row.level} onChange={(event) => change(row.key, { level: event.target.value })} className={inputBox}>
                  <option value="">Level</option>
                  {WORD_LEVELS.map((level) => <option key={level} value={level}>{level} · {levelNames[level]}</option>)}
                </select>
                <input aria-label={`Bangla meaning ${index + 1}`} lang="bn" value={row.meaningBn} onChange={(event) => change(row.key, { meaningBn: event.target.value })} placeholder="বাংলা অর্থ" className={inputBox} />
                <input aria-label={`English meaning ${index + 1}`} value={row.meaning} onChange={(event) => change(row.key, { meaning: event.target.value })} placeholder="English meaning (optional)" className={inputBox} />
                <input aria-label={`Example ${index + 1}`} value={row.example} onChange={(event) => change(row.key, { example: event.target.value })} placeholder="Example sentence (optional)" className={`${inputBox} lg:col-span-2`} />
                <input aria-label={`Synonym ${index + 1}`} value={row.synonym} onChange={(event) => change(row.key, { synonym: event.target.value })} placeholder="Synonym (optional)" autoCapitalize="none" className={inputBox} />
                <input aria-label={`Synonym in Bangla ${index + 1}`} lang="bn" value={row.synonymBn} onChange={(event) => change(row.key, { synonymBn: event.target.value })} placeholder="Synonym in Bangla (optional)" className={`${inputBox} lg:col-span-2`} />
              </div>
              {rows.length > 1 && (
                <button type="button" onClick={() => setRows((old) => old.filter((item) => item.key !== row.key))} aria-label={`Remove word ${index + 1}`} className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              )}
            </div>
            {errors[row.key] && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{errors[row.key]}</p>}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        {!edit && rows.length < MAX_WORDS_PER_UPLOAD && <button type="button" onClick={() => setRows((old) => [...old, ...add([blank])])} className={buttonOutline}><Plus aria-hidden="true" className="size-4" />Add a row</button>}
        <button type="submit" disabled={pending} className={button}>{pending ? "Saving…" : edit ? "Save changes" : "Save words"}</button>
      </div>
    </form>
  );
}
