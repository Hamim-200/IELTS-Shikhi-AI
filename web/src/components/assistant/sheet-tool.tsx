"use client";

import { useState, useTransition } from "react";
import { Download, FileSpreadsheet, Sparkles, Undo2, Upload } from "lucide-react";
import { toast } from "sonner";
import { fillSheetAction } from "@/app/dashboard/assistant-actions";
import { Card, button, buttonOutline, inputBox } from "@/components/learning/ui";
import { SHEET_LIMITS, colName } from "@/lib/sheets/refs";
import { SheetError, Workbook, parseCsv, type SheetView } from "@/lib/sheets/workbook";
import { cn } from "@/lib/utils";

const examples = ["Fill in the Total and Average columns", "Write a short comment for each student from their marks", "Make a mark sheet for my students with all four skills"];

type Open = { book: Workbook; name: string; sheet: number; view: SheetView };

export function SheetTool({ students }: { students: number }) {
  const [file, setFile] = useState<Open | null>(null);
  const [before, setBefore] = useState<Open | null>(null); // for "Undo"
  const [changed, setChanged] = useState<Set<string>>(new Set());
  const [formulas, setFormulas] = useState<Map<string, string>>(new Map());
  const [instruction, setInstruction] = useState("");
  const [mayChange, setMayChange] = useState(false);
  const [useStudents, setUseStudents] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  function show(book: Workbook, name: string, sheet = 0) {
    setFile({ book, name, sheet, view: book.view(sheet) });
    setBefore(null);
    setChanged(new Set());
    setFormulas(new Map());
    setMessage("");
  }

  async function open(input: File) {
    try {
      if (input.size > SHEET_LIMITS.fileBytes) throw new SheetError("This file is larger than 5 MB. Copy the part you need into a new file.");
      const name = input.name.replace(/\.[^.]+$/, "");
      if (/\.csv$/i.test(input.name)) {
        const rows = parseCsv(await input.text());
        if (rows.length > SHEET_LIMITS.rows || rows.some((row) => row.length > SHEET_LIMITS.cols)) throw new SheetError(`Use a .csv with at most ${SHEET_LIMITS.rows} rows and ${SHEET_LIMITS.cols} columns.`);
        show(Workbook.fromRows(rows), name);
      } else show(Workbook.open(new Uint8Array(await input.arrayBuffer())), name);
    } catch (error) {
      if (!(error instanceof SheetError)) console.error(error);
      toast.error(error instanceof SheetError ? error.message : "We couldn't open this file. Save it again as .xlsx and try once more.");
    }
  }

  function fill() {
    if (!file) return;
    start(async () => {
      const cells = file.view.rows.flatMap((row, r) => row.map((cell, c) => ({ cell: `${colName(c + 1)}${r + 1}`, ...cell })).filter((cell) => cell.text || cell.locked));
      const reply = await fillSheetAction({ instruction, cells, mayChange, useStudents }).catch(() => ({ ok: false as const, error: "Couldn't reach the AI. Please try again." }));
      if (!reply.ok) {
        toast.error(reply.error);
        return;
      }
      setMessage([reply.message, reply.skipped > 0 && `${reply.skipped} ${reply.skipped === 1 ? "cell was" : "cells were"} left alone because of the rules below.`].filter(Boolean).join(" "));
      if (!reply.edits.length) return;
      const book = file.book.copy();
      book.write(file.sheet, reply.edits);
      setBefore(file);
      setFile({ ...file, book, view: book.view(file.sheet) });
      setChanged(new Set(reply.edits.map((edit) => edit.cell)));
      setFormulas((old) => new Map([...old, ...reply.edits.filter((edit) => edit.value.startsWith("=")).map((edit) => [`${file.sheet}:${edit.cell}`, edit.value] as const)]));
    });
  }

  function download() {
    if (!file) return;
    const url = URL.createObjectURL(new Blob([file.book.toBytes() as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file.name} - filled.xlsx`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const picker = (label: string, style: string) => (
    <label className={cn(style, "cursor-pointer has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50")}>
      <Upload aria-hidden="true" className="size-4" />{label}
      <input type="file" accept=".xlsx,.csv" className="sr-only" onChange={(event) => { const input = event.target.files?.[0]; event.target.value = ""; if (input) void open(input); }} />
    </label>
  );

  if (!file) {
    return (
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); const input = event.dataTransfer.files[0]; if (input) void open(input); }}
        className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-primary/30 bg-card px-6 py-14 text-center"
      >
        <FileSpreadsheet aria-hidden="true" className="size-12 text-primary" />
        <div><h2 className="font-heading text-xl font-bold">Open an Excel sheet</h2><p className="mt-1 text-muted-foreground">Drop an .xlsx or .csv file here. Your own file is never changed; you download a filled copy.</p></div>
        <div className="flex flex-wrap justify-center gap-3">
          {picker("Choose a file", button)}
          <button type="button" className={buttonOutline} onClick={() => show(Workbook.fromRows([]), "New table")}>Start with an empty table</button>
        </div>
      </div>
    );
  }

  const { view, book, sheet } = file;
  return (
    <div className="space-y-6">
      <Card title={file.name} action={picker("Open another", buttonOutline)}>
        <div className="space-y-4">
          <label className="block text-sm font-semibold">What should the AI do?<textarea rows={3} maxLength={2000} value={instruction} onChange={(event) => setInstruction(event.target.value)} placeholder="In Bangla or English" className={`${inputBox} mt-1.5 font-normal`} /></label>
          <ul className="flex flex-wrap gap-2">{examples.map((item) => <li key={item}><button type="button" onClick={() => setInstruction(item)} className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground">{item}</button></li>)}</ul>
          <div className="space-y-2 text-sm">
            <label className="flex items-start gap-2.5"><input type="checkbox" checked={mayChange} onChange={(event) => setMayChange(event.target.checked)} className="mt-1 accent-primary" />It may also change cells that are already filled</label>
            {students > 0 && <label className="flex items-start gap-2.5"><input type="checkbox" checked={useStudents} onChange={(event) => setUseStudents(event.target.checked)} className="mt-1 accent-primary" /><span>Use my {students} {students === 1 ? "student's name and results" : "students' names and results"} from the website<span className="block text-muted-foreground">They are sent to Google Gemini for this request. No emails or phone numbers.</span></span></label>}
          </div>
          <button type="button" onClick={fill} disabled={pending || instruction.trim().length < 5} className={button}><Sparkles aria-hidden="true" className={cn("size-4", pending && "animate-spin")} />{pending ? "Working on it…" : "Fill in the sheet"}</button>
        </div>
      </Card>

      <Card
        title={changed.size ? `Check ${changed.size} new ${changed.size === 1 ? "cell" : "cells"}` : "Your sheet"}
        action={
          <div className="flex flex-wrap gap-2">
            {before && <button type="button" className={buttonOutline} onClick={() => { setFile(before); setBefore(null); setChanged(new Set()); setMessage(""); }}><Undo2 aria-hidden="true" className="size-4" />Undo</button>}
            <button type="button" className={button} disabled={!view.rows.length} onClick={download}><Download aria-hidden="true" className="size-4" />Download .xlsx</button>
          </div>
        }
      >
        <div role="status">{message && <p className="mb-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">{message}</p>}</div>
        {book.sheets.length > 1 && (
          <div role="group" aria-label="Sheets" className="mb-3 flex flex-wrap gap-2">
            {book.sheets.map((item, index) => <button key={item.path} type="button" aria-pressed={index === sheet} onClick={() => { setFile({ ...file, sheet: index, view: book.view(index) }); setBefore(null); setChanged(new Set()); }} className={cn("rounded-lg border px-3 py-1 text-sm font-semibold", index === sheet ? "border-primary bg-secondary text-secondary-foreground" : "border-border")}>{item.name}</button>)}
          </div>
        )}
        {view.rows.length === 0 ? <p className="text-muted-foreground">This table is empty. Tell the AI what to build.</p> : (
          <div className="max-h-[32rem] overflow-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Sheet preview">
            <table className="border-collapse text-sm">
              <thead className="sticky top-0 z-10"><tr><th className="border border-border bg-muted" />{view.rows[0].map((_, c) => <th key={c} scope="col" className="min-w-24 border border-border bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">{colName(c + 1)}</th>)}</tr></thead>
              <tbody>
                {view.rows.map((row, r) => (
                  <tr key={r}>
                    <th scope="row" className="border border-border bg-muted px-2 text-xs font-semibold tabular-nums text-muted-foreground">{r + 1}</th>
                    {row.map((cell, c) => {
                      const ref = `${colName(c + 1)}${r + 1}`;
                      const formula = formulas.get(`${sheet}:${ref}`);
                      return <td key={c} className={cn("max-w-72 border border-border px-2.5 py-1.5 align-top", changed.has(ref) && "animate-fade-in bg-highlight/20 font-medium")}>{cell.text || (cell.locked && formula ? <code className="text-xs">{formula}</code> : "")}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          {view.cut && `Only the first ${SHEET_LIMITS.rows} rows and ${SHEET_LIMITS.cols} columns are shown and used. `}
          Cells with a formula are never changed. New formulas show their result when you open the file in Excel. AI can be wrong, so check the yellow cells.
        </p>
      </Card>
    </div>
  );
}
