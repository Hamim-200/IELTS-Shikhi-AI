import { THREADS } from "@/lib/games/vocab-match/motifs";

const pairs = [
  { word: "big", partner: "large", row: 1 },
  { word: "book", partner: "বই", row: 2, bangla: true },
  { word: "begin", partner: "start", row: 0 },
];

/** Three sewn pairs next to the title, so a visitor sees the game before logging in. */
export function HowItWorks() {
  const cloth = "grid h-14 place-items-center rounded-xl px-3 text-lg font-bold text-navy outline-2 -outline-offset-[6px] outline-dashed outline-navy/30";
  const right = [...pairs.keys()].sort((a, b) => pairs[a].row - pairs[b].row);
  return (
    <div role="img" aria-label="Examples: big and large, book and বই, begin and start, joined with thread" className="mx-auto grid w-full max-w-md grid-cols-[1fr_5rem_1fr] rounded-2xl bg-[#0b5154] p-4 shadow-lift">
      <div aria-hidden="true" className="grid gap-3">{pairs.map((pair, i) => <span key={pair.word} className={cloth} style={{ backgroundColor: THREADS[i] }}>{pair.word}</span>)}</div>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
        {pairs.map((pair, i) => {
          const from = 14.5 + i * 35.5;
          const to = 14.5 + pair.row * 35.5;
          return <path key={pair.word} d={`M0 ${from}C50 ${from} 50 ${to} 100 ${to}`} fill="none" stroke={THREADS[i]} strokeWidth="4.5" strokeDasharray="11 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <div aria-hidden="true" className="grid gap-3">{right.map((i) => <span key={i} lang={pairs[i].bangla ? "bn" : undefined} className={cloth} style={{ backgroundColor: THREADS[i] }}>{pairs[i].partner}</span>)}</div>
    </div>
  );
}
