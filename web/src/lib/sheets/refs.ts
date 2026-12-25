// Cell names ("B12") and the rules for what the AI may write into a sheet. Used in the browser and on the server.

export const SHEET_LIMITS = { rows: 200, cols: 26, cells: 600, fileBytes: 5_000_000 };

export type CellEdit = { cell: string; value: string };

/** "B12" → { row: 12, col: 2 }, or null. */
export function parseRef(ref: string) {
  const match = /^([A-Z]{1,3})([1-9]\d{0,6})$/.exec(ref);
  if (!match) return null;
  const col = [...match[1]].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0);
  return { row: Number(match[2]), col };
}

export function colName(col: number) {
  let name = "";
  for (let n = col; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}

const FUNCTIONS = new Set(["SUM", "AVERAGE", "COUNT", "COUNTA", "COUNTIF", "SUMIF", "AVERAGEIF", "MIN", "MAX", "ROUND", "IF", "AND", "OR", "NOT", "RANK", "MEDIAN", "ABS", "IFERROR"]);

/** Only simple formulas inside the same sheet: no links to websites or other files. */
export function safeFormula(value: string) {
  const formula = value.slice(1);
  if (!formula || formula.length > 300) return false;
  const code = formula.replace(/"[^"]*"/g, '""');
  if (!/^[A-Za-z0-9$:,.()+\-*/<>=&%"\s]+$/.test(code)) return false;
  return [...code.matchAll(/([A-Za-z][A-Za-z0-9.]*)\s*\(/g)].every((match) => FUNCTIONS.has(match[1].toUpperCase()));
}
