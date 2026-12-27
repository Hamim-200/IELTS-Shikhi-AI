import { FLOORS } from "@/lib/games/sentence-builder/types";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";
import { readRows, sampleFile, type Column } from "@/lib/sheets/read-rows";
import { SheetError } from "@/lib/sheets/workbook";
import type { SentenceSetRow } from "@/lib/validations/sentence-set";

// The Excel or CSV file for Sentence Builder: one sentence in each row. Rows with the same level and name go together, five to a set.

type Key = "level" | "name" | "tip" | "pattern" | "text" | "bangla" | "spare";
const COLUMNS: Column<Key>[] = [
  { key: "level", title: "Level", names: /level|cefr/i },
  { key: "name", title: "Grammar name", names: /name|grammar|topic/i },
  { key: "tip", title: "Tip", names: /tip|rule/i },
  { key: "pattern", title: "Pattern", names: /pattern/i },
  { key: "text", title: "Sentence", names: /^(?!.*(bangla|bengali)).*sentence/i },
  { key: "bangla", title: "Bangla", names: /bangla|bengali|বাংলা/i },
  { key: "spare", title: "Extra brick", names: /extra|spare|wrong/i },
];

const start = ["A1", "I like and she likes", "Add s to the action with he, she or it.", "who + like / likes + thing"];
export const sentenceSample = () =>
  sampleFile(COLUMNS, [
    [...start, "I like green tea.", "আমি সবুজ চা পছন্দ করি।", "likes"],
    [...start, "She likes old songs.", "সে পুরোনো গান পছন্দ করে।", "like"],
    [...start, "We like our school.", "আমরা আমাদের স্কুল পছন্দ করি।", "likes"],
    [...start, "He likes spicy food.", "সে ঝাল খাবার পছন্দ করে।", "like"],
    [...start, "They / like / playing cricket / in the / rain.", "তারা বৃষ্টিতে ক্রিকেট খেলতে পছন্দ করে।", "likes"],
  ]);

export async function readSentenceFile(file: File): Promise<SentenceSetRow[]> {
  const sets = new Map<string, SentenceSetRow>();
  let last = "";
  for (const row of await readRows(file, COLUMNS, "text")) {
    if (!row.text && !row.bangla) continue;
    // The level, name, tip and pattern only have to stand in the first row of a set.
    const key = row.name ? `${row.level}|${row.name}`.toLowerCase() : last;
    last = key;
    const set = sets.get(key) ?? { level: WORD_LEVELS.find((level) => level === row.level.toUpperCase()) ?? "", name: row.name, tip: row.tip, pattern: row.pattern, sentences: [] };
    set.sentences.push({ text: row.text, bangla: row.bangla, spare: row.spare });
    sets.set(key, set);
  }
  if (!sets.size) throw new SheetError("We found no sentences in this file. Get the example file to see the columns.");
  // Five to a set. A set that is too short gets empty rows, so the teacher sees what is missing.
  return [...sets.values()].flatMap((set) =>
    Array.from({ length: Math.ceil(set.sentences.length / FLOORS) }, (_, n) => ({
      ...set,
      sentences: Array.from({ length: FLOORS }, (_, i) => set.sentences[n * FLOORS + i] ?? { text: "", bangla: "", spare: "" }),
    })),
  );
}
