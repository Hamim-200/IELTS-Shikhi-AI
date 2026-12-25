import { strFromU8, strToU8, unzipSync, zipSync, type Unzipped } from "fflate";
import { SHEET_LIMITS, colName, parseRef, safeFormula, type CellEdit } from "@/lib/sheets/refs";

// Opens an Excel (.xlsx) or .csv file in the browser, and writes new values into it.
// Only the changed cells are touched, so colours, column widths, charts and other sheets stay as they were.

const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const RELS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** `locked` cells hold a formula or sit under a merged cell. They're never changed. */
export type Cell = { text: string; locked: boolean };
export type SheetView = { name: string; rows: Cell[][]; cut: boolean };

export class SheetError extends Error {}

const parse = (text: string) => {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) throw new SheetError("We couldn't read this file. Save it again as .xlsx and try once more.");
  return doc;
};
const all = (node: Document | Element, name: string) => [...node.getElementsByTagNameNS(MAIN, name)];
const textOf = (node: Element) => all(node, "t").filter((item) => item.parentElement?.localName !== "rPh").map((item) => item.textContent ?? "").join("");

/** Style numbers that show a date or time. */
function dateStyles(files: Unzipped) {
  if (!files["xl/styles.xml"]) return new Set<number>();
  const doc = parse(strFromU8(files["xl/styles.xml"]));
  const custom = new Map(all(doc, "numFmt").map((item) => [Number(item.getAttribute("numFmtId")), item.getAttribute("formatCode") ?? ""]));
  const list = doc.getElementsByTagNameNS(MAIN, "cellXfs")[0];
  const result = new Set<number>();
  if (list) {
    all(list, "xf").forEach((item, index) => {
      const id = Number(item.getAttribute("numFmtId"));
      const code = (custom.get(id) ?? "").replace(/"[^"]*"|\[[^\]]*\]|\\./g, "");
      if ((id >= 14 && id <= 22) || (id >= 45 && id <= 47) || /[ymdhs]/i.test(code)) result.add(index);
    });
  }
  return result;
}

function showDate(serial: number) {
  const iso = new Date(Math.round((serial - 25569) * 86_400) * 1000).toISOString();
  if (serial < 1) return iso.slice(11, 16);
  return serial % 1 ? `${iso.slice(0, 10)} ${iso.slice(11, 16)}` : iso.slice(0, 10);
}

export class Workbook {
  private constructor(private files: Unzipped, readonly sheets: { name: string; path: string }[]) {}

  static open(bytes: Uint8Array) {
    let files: Unzipped;
    try {
      files = unzipSync(bytes);
    } catch {
      throw new SheetError("This isn't an .xlsx or .csv file. In Excel, choose Save As and pick .xlsx.");
    }
    if (!files["xl/workbook.xml"] || !files["xl/_rels/workbook.xml.rels"]) throw new SheetError("This isn't an .xlsx or .csv file. In Excel, choose Save As and pick .xlsx.");
    const targets = new Map(
      [...parse(strFromU8(files["xl/_rels/workbook.xml.rels"])).getElementsByTagName("Relationship")].map((item) => {
        const target = item.getAttribute("Target") ?? "";
        return [item.getAttribute("Id"), target.startsWith("/") ? target.slice(1) : `xl/${target}`];
      }),
    );
    const sheets = all(parse(strFromU8(files["xl/workbook.xml"])), "sheet").flatMap((item) => {
      const path = targets.get(item.getAttributeNS(RELS, "id"));
      return path?.includes("worksheets/") && files[path] ? [{ name: item.getAttribute("name") ?? "Sheet", path }] : [];
    });
    if (!sheets.length) throw new SheetError("There are no sheets in this file.");
    return new Workbook(files, sheets);
  }

  /** A new workbook from plain rows (used for .csv files and empty tables). */
  static fromRows(rows: string[][]) {
    const xml = (body: string) => strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${body}`);
    const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
    const files: Unzipped = {
      "[Content_Types].xml": xml(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}.worksheet+xml"/></Types>`),
      "_rels/.rels": xml(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RELS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
      "xl/workbook.xml": xml(`<workbook xmlns="${MAIN}" xmlns:r="${RELS}"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`),
      "xl/_rels/workbook.xml.rels": xml(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RELS}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`),
      "xl/worksheets/sheet1.xml": xml(`<worksheet xmlns="${MAIN}"><sheetData/></worksheet>`),
    };
    const book = new Workbook(files, [{ name: "Sheet1", path: "xl/worksheets/sheet1.xml" }]);
    // Values from a .csv are data, so a leading "=" stays text here.
    book.write(0, rows.flatMap((row, r) => row.map((value, c) => ({ cell: `${colName(c + 1)}${r + 1}`, value })).filter((item) => item.value !== "")), true);
    return book;
  }

  view(index: number): SheetView {
    const sheet = this.sheets[index];
    const doc = parse(strFromU8(this.files[sheet.path]));
    const shared = this.files["xl/sharedStrings.xml"] ? all(parse(strFromU8(this.files["xl/sharedStrings.xml"])), "si").map(textOf) : [];
    const dates = dateStyles(this.files);
    const found = new Map<string, Cell>();
    let maxRow = 0;
    let maxCol = 0;
    let cut = false;
    for (const node of all(doc, "c")) {
      const ref = node.getAttribute("r") ?? "";
      const place = parseRef(ref);
      if (!place) continue;
      const value = all(node, "v")[0]?.textContent ?? "";
      const type = node.getAttribute("t");
      let text = value;
      if (type === "s") text = shared[Number(value)] ?? "";
      else if (type === "inlineStr") text = textOf(node);
      else if (type === "b") text = value === "1" ? "TRUE" : "FALSE";
      else if (!type || type === "n") {
        if (value && dates.has(Number(node.getAttribute("s") ?? 0))) text = showDate(Number(value));
        else if (value && Number.isFinite(Number(value))) text = String(Number(Number(value).toPrecision(12)));
      }
      const locked = all(node, "f").length > 0;
      if (!text && !locked) continue;
      if (place.row > SHEET_LIMITS.rows || place.col > SHEET_LIMITS.cols) {
        cut = true;
        continue;
      }
      found.set(ref, { text, locked });
      maxRow = Math.max(maxRow, place.row);
      maxCol = Math.max(maxCol, place.col);
    }
    for (const node of all(doc, "mergeCell")) {
      const [from, to] = (node.getAttribute("ref") ?? "").split(":").map(parseRef);
      if (!from || !to) continue;
      for (let row = from.row; row <= Math.min(to.row, SHEET_LIMITS.rows); row++) {
        for (let col = from.col; col <= Math.min(to.col, SHEET_LIMITS.cols); col++) {
          if (row !== from.row || col !== from.col) found.set(`${colName(col)}${row}`, { text: "", locked: true });
        }
      }
    }
    const rows = Array.from({ length: maxRow }, (_, r) => Array.from({ length: maxCol }, (_, c) => found.get(`${colName(c + 1)}${r + 1}`) ?? { text: "", locked: false }));
    return { name: sheet.name, rows, cut };
  }

  write(index: number, edits: CellEdit[], asText = false) {
    const path = this.sheets[index].path;
    const doc = parse(strFromU8(this.files[path]));
    const data = doc.getElementsByTagNameNS(MAIN, "sheetData")[0];
    const rows = new Map([...data.children].map((node) => [Number(node.getAttribute("r")), node]));
    const make = (name: string) => doc.createElementNS(MAIN, name);

    for (const { cell, value } of edits) {
      const place = parseRef(cell);
      if (!place) continue;
      let row = rows.get(place.row);
      if (!row) {
        row = make("row");
        row.setAttribute("r", String(place.row));
        data.insertBefore(row, [...data.children].find((node) => Number(node.getAttribute("r")) > place.row) ?? null);
        rows.set(place.row, row);
      }
      let node = [...row.children].find((item) => item.getAttribute("r") === cell);
      if (!node) {
        node = make("c");
        node.setAttribute("r", cell);
        // Look like the cell above, so a new row matches the table.
        const above = [...(rows.get(place.row - 1)?.children ?? [])].find((item) => item.getAttribute("r") === `${colName(place.col)}${place.row - 1}`);
        if (above?.getAttribute("s") && place.row > 2) node.setAttribute("s", above.getAttribute("s")!);
        row.insertBefore(node, [...row.children].find((item) => (parseRef(item.getAttribute("r") ?? "")?.col ?? 0) > place.col) ?? null);
      }
      node.removeAttribute("t");
      node.replaceChildren();
      if (!asText && value.startsWith("=") && safeFormula(value)) {
        const formula = make("f");
        formula.textContent = value.slice(1);
        node.append(formula);
      } else if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(value)) {
        const number = make("v");
        number.textContent = value;
        node.append(number);
      } else if (value) {
        node.setAttribute("t", "inlineStr");
        const holder = make("is");
        const text = make("t");
        text.setAttribute("xml:space", "preserve");
        // Control characters aren't allowed in Excel files.
        text.textContent = value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
        holder.append(text);
        node.append(holder);
      }
    }
    // The saved size of the table may be too small now. Excel works it out again.
    doc.getElementsByTagNameNS(MAIN, "dimension")[0]?.remove();
    this.files[path] = strToU8(new XMLSerializer().serializeToString(doc));
    this.recalculate();
  }

  /** Asks Excel to work out every formula again when the file opens. */
  private recalculate() {
    const doc = parse(strFromU8(this.files["xl/workbook.xml"]));
    let calc = doc.getElementsByTagNameNS(MAIN, "calcPr")[0];
    if (!calc) {
      calc = doc.createElementNS(MAIN, "calcPr");
      const after = ["oleSize", "customWorkbookViews", "pivotCaches", "smartTagPr", "smartTagTypes", "webPublishing", "fileRecoveryPr", "webPublishObjects", "extLst"];
      const root = doc.documentElement;
      root.insertBefore(calc, [...root.children].find((node) => after.includes(node.localName)) ?? null);
    }
    calc.setAttribute("fullCalcOnLoad", "1");
    this.files["xl/workbook.xml"] = strToU8(new XMLSerializer().serializeToString(doc));
  }

  copy() {
    return new Workbook({ ...this.files }, this.sheets);
  }

  toBytes() {
    return zipSync(this.files);
  }
}

/** Reads .csv text, with quotes, commas and line breaks inside cells. */
export function parseCsv(source: string) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const head = text.split("\n", 1)[0];
  const comma = [",", ";", "\t"].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') row[row.length - 1] += text[i++];
      else if (char === '"') quoted = false;
      else row[row.length - 1] += char;
    } else if (char === '"') quoted = true;
    else if (char === comma) row.push("");
    else if (char === "\n") rows.push([""]);
    else row[row.length - 1] += char;
  }
  if (rows.at(-1)?.join("") === "") rows.pop();
  return rows;
}
