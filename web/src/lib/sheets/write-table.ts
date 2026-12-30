import { strToU8, zipSync } from "fflate";
import { colName } from "@/lib/sheets/refs";

// Makes a .csv or .xlsx file from a table, on the server. The first row holds the headings.
// Every cell is text, so phone numbers keep their first 0 in Excel.

const BOM = "\uFEFF";

/** People type these values themselves. A cell starting with one of these could run as a formula in Excel, so it gets a ' in front. */
function csvCell(value: string) {
  const phone = /^\+?[0-9][0-9\s-]*$/.test(value);
  const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(value) && !phone ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(rows: string[][]) {
  // The mark at the start tells Excel the text is UTF-8, so Bangla names show correctly.
  return BOM + rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

const xmlText = (value: string) =>
  value
    // Not allowed in Excel files.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .toWellFormed()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function toXlsx(name: string, rows: string[][]) {
  const main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rels = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const pack = "http://schemas.openxmlformats.org/package/2006";
  const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const xml = (body: string) => strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${body}`);

  const widths = rows[0].map((_, col) => Math.min(50, Math.max(...rows.map((row) => row[col].length)) + 3));
  const last = `${colName(widths.length)}${rows.length}`;
  const cell = (value: string, row: number, col: number) => `<c r="${colName(col + 1)}${row + 1}" s="${row ? 0 : 1}" t="inlineStr"><is><t xml:space="preserve">${xmlText(value)}</t></is></c>`;
  const sheet = [
    `<worksheet xmlns="${main}">`,
    // The headings stay in view while scrolling.
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`,
    `<cols>${widths.map((width, col) => `<col min="${col + 1}" max="${col + 1}" width="${width}" customWidth="1"/>`).join("")}</cols>`,
    `<sheetData>${rows.map((row, r) => `<row r="${r + 1}">${row.map((value, c) => cell(value, r, c)).join("")}</row>`).join("")}</sheetData>`,
    `<autoFilter ref="A1:${last}"/></worksheet>`,
  ].join("");
  const font = (bold: string) => `<font>${bold}<sz val="11"/><name val="Calibri"/></font>`;

  return zipSync({
    "[Content_Types].xml": xml(`<Types xmlns="${pack}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}.worksheet+xml"/></Types>`),
    "_rels/.rels": xml(`<Relationships xmlns="${pack}/relationships"><Relationship Id="rId1" Type="${rels}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    "xl/workbook.xml": xml(`<workbook xmlns="${main}" xmlns:r="${rels}"><bookViews><workbookView/></bookViews><sheets><sheet name="${xmlText(name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    "xl/_rels/workbook.xml.rels": xml(`<Relationships xmlns="${pack}/relationships"><Relationship Id="rId1" Type="${rels}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rels}/styles" Target="styles.xml"/></Relationships>`),
    // Style 1 is bold, for the headings. Format 49 is Excel's "Text".
    "xl/styles.xml": xml(`<styleSheet xmlns="${main}"><fonts count="2">${font("")}${font("<b/>")}</fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`),
    "xl/worksheets/sheet1.xml": xml(sheet),
  });
}
