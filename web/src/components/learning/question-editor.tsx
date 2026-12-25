"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { buttonOutline, inputBox } from "@/components/learning/ui";
import { TFNG, type Question, type QuestionType } from "@/lib/learning/types";

type Row = { key: number; type: QuestionType; prompt: string; options: string; answers: string; explain: string };
let nextKey = 1;
const blank = (): Row => ({ key: nextKey++, type: "mcq", prompt: "", options: "", answers: "", explain: "" });

/** Lets a teacher build questions. The result goes into the form as JSON, and the server checks it. */
export function QuestionEditor({ initial = [] }: { initial?: Question[] }) {
  const [rows, setRows] = useState<Row[]>(() =>
    initial.map((item, index) => ({ key: -index - 1, type: item.type, prompt: item.prompt, options: item.options?.join("\n") ?? "", answers: item.answers.join(item.type === "gap" ? " | " : ""), explain: item.explain })),
  );
  const update = (key: number, change: Partial<Row>) => setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...change } : row)));
  const lines = (value: string) => value.split("\n").map((item) => item.trim()).filter(Boolean);
  const value = rows.map(({ type, prompt, options, answers, explain }) => ({
    type,
    prompt,
    explain,
    ...(type === "mcq" && { options: lines(options) }),
    answers: type === "gap" ? answers.split("|").map((item) => item.trim()).filter(Boolean) : [answers.trim()],
  }));

  return (
    <fieldset className="space-y-4">
      <legend className="mb-2 text-sm font-semibold text-foreground">Questions ({rows.length})</legend>
      <input type="hidden" name="questions" value={JSON.stringify(value)} />
      {rows.map((row, index) => (
        <div key={row.key} className="space-y-3 rounded-xl border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold text-primary">{index + 1}.</span>
            <select aria-label={`Type of question ${index + 1}`} value={row.type} onChange={(event) => update(row.key, { type: event.target.value as QuestionType, answers: "" })} className={`${inputBox} max-w-56`}>
              <option value="mcq">Multiple choice</option>
              <option value="tfng">True / False / Not Given</option>
              <option value="gap">Fill the gap</option>
            </select>
            <button type="button" aria-label={`Remove question ${index + 1}`} onClick={() => setRows((prev) => prev.filter((item) => item.key !== row.key))} className="ml-auto rounded-full p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
          </div>
          <input aria-label={`Question ${index + 1}`} placeholder={row.type === "gap" ? "The bus leaves at ____." : "Question or statement"} value={row.prompt} onChange={(event) => update(row.key, { prompt: event.target.value })} className={inputBox} />
          {row.type === "mcq" && <textarea aria-label={`Choices for question ${index + 1}`} rows={4} placeholder={"One choice per line"} value={row.options} onChange={(event) => update(row.key, { options: event.target.value })} className={inputBox} />}
          {row.type === "gap" ? (
            <input aria-label={`Accepted answers for question ${index + 1}`} placeholder="Accepted answers, for example: 8.40 | 8:40" value={row.answers} onChange={(event) => update(row.key, { answers: event.target.value })} className={inputBox} />
          ) : (
            <select aria-label={`Correct answer for question ${index + 1}`} value={row.answers} onChange={(event) => update(row.key, { answers: event.target.value })} className={inputBox}>
              <option value="">Choose the correct answer</option>
              {(row.type === "tfng" ? TFNG : [...new Set(lines(row.options))]).map((option) => <option key={option}>{option}</option>)}
            </select>
          )}
          <input aria-label={`Explanation for question ${index + 1}`} placeholder="Why is this the answer?" value={row.explain} onChange={(event) => update(row.key, { explain: event.target.value })} className={inputBox} />
        </div>
      ))}
      <button type="button" className={buttonOutline} onClick={() => setRows((prev) => [...prev, blank()])}><Plus aria-hidden="true" className="size-4" />Add question</button>
    </fieldset>
  );
}
