import Link from "next/link";
import { WORD_LEVELS, levelNames, type WordLevel } from "@/lib/games/word-guess/types";
import { cn } from "@/lib/utils";

/** The A1 to C1 buttons below a session. */
export function LevelNav({ path, level }: { path: string; level: WordLevel }) {
  return (
    <nav aria-label="Level" className="flex flex-wrap justify-center gap-2">
      {WORD_LEVELS.map((item) => (
        <Link
          key={item}
          href={`${path}?level=${item}`}
          aria-current={item === level ? "page" : undefined}
          title={levelNames[item]}
          className={cn(
            "inline-flex h-10 items-center rounded-full border px-4 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white",
            item === level ? "border-white bg-white text-navy" : "border-white/20 text-white/80 hover:bg-white/10 hover:text-white",
          )}
        >
          {item}
        </Link>
      ))}
    </nav>
  );
}
