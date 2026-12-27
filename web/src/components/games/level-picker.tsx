import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { levelNames, type WordLevel } from "@/lib/games/word-guess/types";

type Props = {
  path: string;
  levels: { level: WordLevel; total: number; done: number; open: boolean }[];
  /** What is counted, like "words". */
  unit: string;
  start: string;
};

/** The A1 to C1 cards on the start page of a game. */
export function LevelPicker({ path, levels, unit, start }: Props) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {levels.map(({ level, total, done, open }) => (
        <li key={level}>
          <Link
            href={`${path}?level=${level}`}
            className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft outline-none transition-[translate,box-shadow] hover:-translate-y-1 hover:shadow-lift focus-visible:ring-4 focus-visible:ring-ring lg:flex-col lg:items-start lg:gap-3"
          >
            <span className="font-accent text-4xl font-bold leading-none text-foreground">{level}</span>
            <span className="min-w-0 flex-1 lg:w-full">
              <span className="block font-semibold text-foreground">{levelNames[level]}</span>
              <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-highlight" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">{done} of {total} {unit}</span>
            </span>
            <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground">
              {open ? "Continue" : start}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
