import type { HomeworkDraft } from "@/lib/ai/teacher";

/** The AI's comment and corrections as one text that the teacher can edit. */
export function draftComment({ comment, corrections }: Pick<HomeworkDraft, "comment" | "corrections">) {
  const list = corrections.map((item) => `• ${item.original} → ${item.correction}\n  ${item.why}`).join("\n");
  return (list ? `${comment.trim()}\n\nCorrections:\n${list}` : comment.trim()).slice(0, 5000);
}
