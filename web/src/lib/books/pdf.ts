import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { FreeBook } from "@/content/free-resources";

// Turns the pages of a book into pictures on the server. Visitors who aren't logged in only ever get
// these pictures, never the PDF itself.

const root = process.cwd();
/** Sharp on phones and laptops, and still a small file. */
const PAGE_WIDTH = 1200;
const KEEP = 80;

export const readBook = (book: FreeBook) => readFile(path.join(root, "books", book.pdf));

const open = new Map<string, Promise<PDFDocumentProxy>>();
function openBook(book: FreeBook) {
  let doc = open.get(book.slug);
  if (!doc) {
    doc = (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const files = path.join(root, "node_modules/pdfjs-dist").replaceAll("\\", "/");
      return pdfjs.getDocument({
        data: new Uint8Array(await readBook(book)),
        standardFontDataUrl: `${files}/standard_fonts/`,
        cMapUrl: `${files}/cmaps/`,
        wasmUrl: `${files}/wasm/`,
        verbosity: pdfjs.VerbosityLevel.ERRORS,
      }).promise;
    })();
    open.set(book.slug, doc);
    // A file that couldn't be opened is tried again next time.
    doc.catch(() => open.delete(book.slug));
  }
  return doc;
}

/** How many pages, and the shape of a page (width / height). */
export async function bookInfo(book: FreeBook) {
  const doc = await openBook(book);
  const { width, height } = (await doc.getPage(1)).getViewport({ scale: 1 });
  return { pages: doc.numPages, ratio: width / height };
}

const ready = new Map<string, Promise<Uint8Array<ArrayBuffer>>>();
let line: Promise<unknown> = Promise.resolve();

/** One page as a picture, or null when the book has no such page. */
export async function bookPage(book: FreeBook, number: number) {
  const doc = await openBook(book);
  if (!Number.isInteger(number) || number < 1 || number > doc.numPages) return null;
  const key = `${book.slug}/${number}`;
  let picture = ready.get(key);
  if (!picture) {
    // One page at a time, so many readers at once can't use up the server.
    picture = line.then(() => draw(doc, number));
    line = picture.catch(() => {});
    ready.set(key, picture);
    picture.catch(() => ready.delete(key));
    if (ready.size > KEEP) ready.delete(ready.keys().next().value!);
  }
  return picture;
}

async function draw(doc: PDFDocumentProxy, number: number) {
  const page = await doc.getPage(number);
  const viewport = page.getViewport({ scale: PAGE_WIDTH / page.getViewport({ scale: 1 }).width });
  const canvas = createCanvas(Math.round(viewport.width), Math.round(viewport.height));
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport, background: "white" }).promise;
  page.cleanup();
  return new Uint8Array(await canvas.encode("webp", 82));
}
