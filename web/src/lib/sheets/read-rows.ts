import { SHEET_LIMITS } from "@/lib/sheets/refs";
import { parseCsv, SheetError, Workbook } from "@/lib/sheets/workbook";

// Reads a teacher's upload (.xlsx or .csv) in the browser. The rows go into a form, so the teacher checks them before saving.

export type Column<K extends string> = { key: K; title: string; /** Matches the titles people use for this column. */ names: RegExp };

/** An empty file with the right columns and some example rows. */
export function sampleFile<K extends string>(columns: Column<K>[], examples: string[][]) {
  return Workbook.fromRows([columns.map((column) => column.title), ...examples]).toBytes();
}

/** Rows as objects. With a header row the columns can be in any order. Without one they follow `columns`. */
export async function readRows<K extends string>(file: File, columns: Column<K>[], main: K): Promise<Record<K, string>[]> {
  if (file.size > SHEET_LIMITS.fileBytes) throw new SheetError("This file is larger than 5 MB.");
  const rows = /\.csv$/i.test(file.name)
    ? parseCsv(await file.text())
    : Workbook.open(new Uint8Array(await file.arrayBuffer())).view(0).rows.map((row) => row.map((cell) => cell.text));
  const header = rows[0]?.map((cell) => cell.trim()) ?? [];
  const hasHeader = header.some((cell) => columns.find((column) => column.key === main)!.names.test(cell));
  const used = new Set<number>();
  const places = columns.map((column, index) => {
    if (!hasHeader) return index;
    const place = header.findIndex((cell, i) => !used.has(i) && column.names.test(cell));
    used.add(place);
    return place;
  });
  return rows.slice(hasHeader ? 1 : 0).map((row) => Object.fromEntries(columns.map((column, i) => [column.key, row[places[i]]?.trim() ?? ""])) as Record<K, string>);
}
