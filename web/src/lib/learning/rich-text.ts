// Reads the simple lesson formatting: paragraphs, "- lists", "1. lists", **bold** and *italic*.
// Bold inside italic works too: *I **work** in Khulna.*

export type Piece = { text: string; bold: boolean; italic: boolean };
export type Block = { type: "p" | "ul" | "ol"; items: string[] };

export function toPieces(source: string): Piece[] {
  const pieces: Piece[] = [];
  let bold = false;
  let italic = false;
  let text = "";
  const push = () => {
    if (text) pieces.push({ text, bold, italic });
    text = "";
  };
  for (let i = 0; i < source.length; i++) {
    if (source.startsWith("**", i)) {
      push();
      bold = !bold;
      i++;
    } else if (source[i] === "*" && !(/\s|^$/.test(source[i - 1] ?? "") && /\s|^$/.test(source[i + 1] ?? ""))) {
      push();
      italic = !italic;
    } else text += source[i];
  }
  push();
  return pieces;
}

export const plainText = (source: string) => toPieces(source).map((piece) => piece.text).join("");

export function toBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let open = false; // an empty line closes the current block
  for (const raw of source.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) {
      open = false;
      continue;
    }
    const bullet = line.match(/^[-•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const type = bullet ? "ul" : numbered ? "ol" : "p";
    const item = bullet?.[1] ?? numbered?.[1] ?? line;
    const last = blocks.at(-1);
    if (last?.type === type && (open || type !== "p")) last.items.push(item);
    else blocks.push({ type, items: [item] });
    open = true;
  }
  return blocks;
}

/** Splits "## Heading" sections. Text before the first heading has an empty title. */
export function toSections(source: string) {
  return source
    .split(/^## /m)
    .map((part, index) => {
      if (index === 0) return { title: "", text: part.trim() };
      const [title, ...rest] = part.split("\n");
      return { title: title.trim(), text: rest.join("\n").trim() };
    })
    .filter((section) => section.title || section.text);
}
