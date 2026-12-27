import type { WordRow } from "@/lib/validations/word-guess";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";
import { readRows, sampleFile, type Column } from "@/lib/sheets/read-rows";
import { SheetError } from "@/lib/sheets/workbook";

// The Excel or CSV file for Word Guess and Vocabulary Match words.

const COLUMNS: Column<keyof WordRow>[] = [
  { key: "word", title: "Word", names: /^(english )?word$/i },
  { key: "level", title: "Level", names: /level|cefr/i },
  { key: "meaningBn", title: "Bangla meaning", names: /^(?!.*synonym).*(bangla|bengali|বাংলা|অর্থ)/i },
  { key: "meaning", title: "English meaning", names: /meaning|definition/i },
  { key: "example", title: "Example", names: /example|sentence/i },
  { key: "synonym", title: "Synonym", names: /^(?!.*(bangla|bengali)).*synonym/i },
  { key: "synonymBn", title: "Synonym in Bangla", names: /synonym/i },
];

export const wordSample = () => sampleFile(COLUMNS, [["habit", "A2", "অভ্যাস", "something you do often", "Reading daily is a good habit.", "routine", "নিয়মিত কাজ"]]);

export async function readWordFile(file: File): Promise<WordRow[]> {
  const list = (await readRows(file, COLUMNS, "word"))
    .map((row) => ({ ...row, word: row.word.toLowerCase(), level: WORD_LEVELS.find((item) => item === row.level.toUpperCase()) ?? "" }))
    .filter((row) => row.word || row.meaningBn);
  if (!list.length) throw new SheetError("We found no words in this file. Put the words in the first column.");
  return list;
}
