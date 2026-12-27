import { SHEET_LIMITS } from "@/lib/sheets/refs";
import { SheetError, Workbook, parseCsv } from "@/lib/sheets/workbook";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";
import type { WordRow } from "@/lib/validations/word-guess";

// Reads a teacher's word file (.xlsx or .csv) in the browser. The rows go into the form, so the teacher checks them before saving.

const COLUMNS: { key: keyof WordRow; title: string; names: RegExp }[] = [
  { key: "word", title: "Word", names: /^(english )?word$/i },
  { key: "level", title: "Level", names: /level|cefr/i },
  { key: "meaningBn", title: "Bangla meaning", names: /^(?!.*synonym).*(bangla|bengali|বাংলা|অর্থ)/i },
  { key: "meaning", title: "English meaning", names: /meaning|definition/i },
  { key: "example", title: "Example", names: /example|sentence/i },
  { key: "synonym", title: "Synonym", names: /^(?!.*(bangla|bengali)).*synonym/i },
  { key: "synonymBn", title: "Synonym in Bangla", names: /synonym/i },
];

/** An empty file with the right columns and one example. */
export function sampleFile() {
  return Workbook.fromRows([COLUMNS.map((column) => column.title), ["habit", "A2", "অভ্যাস", "something you do often", "Reading daily is a good habit.", "routine", "নিয়মিত কাজ"]]).toBytes();
}

export async function readWordFile(file: File): Promise<WordRow[]> {
  if (file.size > SHEET_LIMITS.fileBytes) throw new SheetError("This file is larger than 5 MB.");
  const rows = /\.csv$/i.test(file.name)
    ? parseCsv(await file.text())
    : Workbook.open(new Uint8Array(await file.arrayBuffer())).view(0).rows.map((row) => row.map((cell) => cell.text));

  // With a header row the columns can be in any order. Without one they follow COLUMNS.
  const header = rows[0]?.map((cell) => cell.trim()) ?? [];
  const hasHeader = header.some((cell) => COLUMNS[0].names.test(cell));
  const used = new Set<number>();
  const places = COLUMNS.map((column, index) => {
    if (!hasHeader) return index;
    const place = header.findIndex((cell, i) => !used.has(i) && column.names.test(cell));
    used.add(place);
    return place;
  });
  const list = rows
    .slice(hasHeader ? 1 : 0)
    .map((row) => {
      const [word, level, meaningBn, meaning, example, synonym, synonymBn] = places.map((place) => row[place]?.trim() ?? "");
      return { word: word.toLowerCase(), level: WORD_LEVELS.find((item) => item === level.toUpperCase()) ?? "", meaningBn, meaning, example, synonym, synonymBn };
    })
    .filter((row) => row.word || row.meaningBn);
  if (!list.length) throw new SheetError("We found no words in this file. Put the words in the first column.");
  return list;
}
