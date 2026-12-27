import { z } from "zod";
import { toBlocks, toPieces, toSections } from "@/lib/learning/rich-text";

// The text of a newsletter, as the editor (Tiptap) gives it. The server keeps only what is listed here,
// so nothing else can get into an email.

/** https, http, mailto, or a page of our site like /games. */
export const isLink = (href: string) => /^\/(?!\/)/.test(href) || (/^(https?:\/\/|mailto:)/i.test(href) && URL.canParse(href));

const markSchema = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["bold", "italic", "underline"]) }),
  z.object({ type: z.literal("link"), attrs: z.object({ href: z.string().max(1000).refine(isLink, "A link must start with https://, or with / for a page of this site.") }) }),
]);
const inlineSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string(), marks: z.array(markSchema).optional() }),
  z.object({ type: z.literal("hardBreak") }),
]);
const align = z.enum(["left", "center", "right"]).nullish();
const paragraphSchema = z.object({ type: z.literal("paragraph"), attrs: z.object({ textAlign: align }).optional(), content: z.array(inlineSchema).optional() });
const headingSchema = z.object({ type: z.literal("heading"), attrs: z.object({ level: z.union([z.literal(2), z.literal(3)]), textAlign: align }), content: z.array(inlineSchema).optional() });

export type Inline = z.infer<typeof inlineSchema>;
type Paragraph = z.infer<typeof paragraphSchema>;
type List = { type: "bulletList" | "orderedList"; attrs?: { start?: number | null }; content: { type: "listItem"; content: (Paragraph | List)[] }[] };
export type Block = Paragraph | z.infer<typeof headingSchema> | List;
export type NewsletterDoc = { type: "doc"; content: Block[] };

const listSchema: z.ZodType<List> = z.lazy(() =>
  z.object({
    type: z.enum(["bulletList", "orderedList"]),
    attrs: z.object({ start: z.number().int().min(0).max(9999).nullish() }).optional(),
    content: z.array(z.object({ type: z.literal("listItem"), content: z.array(z.union([paragraphSchema, listSchema])) })),
  }),
);
export const newsletterDocSchema: z.ZodType<NewsletterDoc> = z.object({ type: z.literal("doc"), content: z.array(z.union([paragraphSchema, headingSchema, listSchema])) }, "Write the message.");

export const emptyDoc: NewsletterDoc = { type: "doc", content: [{ type: "paragraph" }] };

// ---------- To plain text ----------

const inlineText = (content: Inline[] = []) =>
  content
    .map((part) => {
      if (part.type === "hardBreak") return "\n";
      // The address of a link, unless the text shows it already.
      const link = part.marks?.find((mark) => mark.type === "link");
      return link && link.attrs.href !== part.text ? `${part.text} (${link.attrs.href})` : part.text;
    })
    .join("");

function blockText(block: Block): string {
  if (block.type === "paragraph" || block.type === "heading") return inlineText(block.content);
  const start = block.attrs?.start ?? 1;
  return block.content
    .map((item, i) => `${block.type === "bulletList" ? "-" : `${start + i}.`} ${item.content.map(blockText).join("\n").replaceAll("\n", "\n   ")}`)
    .join("\n");
}

export const docText = (doc: NewsletterDoc) => doc.content.map(blockText).join("\n\n").trim();

// ---------- From simple text ----------

const toInline = (source: string): Inline[] =>
  toPieces(source).map(({ text, bold, italic }) => ({ type: "text", text, marks: [...(bold ? [{ type: "bold" as const }] : []), ...(italic ? [{ type: "italic" as const }] : [])] }));

/** For the welcome email, and for newsletters from before the editor: ## headings, **bold**, *italic* and - lists. */
export function fromSimpleText(source: string): NewsletterDoc {
  const content = toSections(source).flatMap(({ title, text }): Block[] => [
    ...(title ? [{ type: "heading" as const, attrs: { level: 2 as const }, content: toInline(title) }] : []),
    ...toBlocks(text).map(({ type, items }): Block =>
      type === "p"
        ? { type: "paragraph", content: items.flatMap((item, i): Inline[] => [...(i ? [{ type: "hardBreak" as const }] : []), ...toInline(item)]) }
        : { type: type === "ul" ? "bulletList" : "orderedList", content: items.map((item) => ({ type: "listItem" as const, content: [{ type: "paragraph" as const, content: toInline(item) }] })) },
    ),
  ]);
  return { type: "doc", content };
}

/** Newsletters from before the editor are saved as simple text. */
export const asDoc = (body: NewsletterDoc | string) => (typeof body === "string" ? fromSimpleText(body) : body);
