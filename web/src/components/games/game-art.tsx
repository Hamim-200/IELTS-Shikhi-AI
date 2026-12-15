import type { JSX } from "react";
import type { GameId } from "@/content/games";

// Big line drawings shown faintly in the background of each game card.
// They use "currentColor", so the card sets their colour with a text-* class.

type ArtProps = { className?: string };

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// Typing Speed Test: a keyboard
function KeyboardArt({ className }: ArtProps) {
  const rows = [
    { y: 26, start: 22, keys: 7 },
    { y: 56, start: 36, keys: 6 },
    { y: 86, start: 22, keys: 7 },
  ];
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
      <rect x="6" y="6" width="228" height="138" rx="20" {...line} />
      {rows.map((row) =>
        Array.from({ length: row.keys }, (_, i) => (
          <rect key={`${row.y}-${i}`} x={row.start + i * 29} y={row.y} width="20" height="18" rx="5" {...line} />
        )),
      )}
      {/* Space bar */}
      <rect x="64" y="114" width="112" height="16" rx="6" {...line} />
    </svg>
  );
}

// Word Guess: letter tiles, the first row partly solved
function TilesArt({ className }: ArtProps) {
  const letters = ["W", "O", "R", "D", ""];
  return (
    <svg viewBox="0 0 226 140" className={className} aria-hidden="true">
      {Array.from({ length: 3 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => {
          const x = 6 + col * 44;
          const y = 6 + row * 44;
          const letter = row === 0 ? letters[col] : "";
          return (
            <g key={`${row}-${col}`}>
              <rect x={x} y={y} width="36" height="36" rx="8" {...line} strokeDasharray={row === 2 ? "6 7" : undefined} />
              {letter && (
                <text
                  x={x + 18}
                  y={y + 27}
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="800"
                  fill="currentColor"
                >
                  {letter}
                </text>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
}

// Vocabulary Match: two columns of word cards joined by lines
function MatchArt({ className }: ArtProps) {
  const ys = [22, 80, 138];
  const pairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 0],
  ];
  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
      {ys.map((y) => (
        <g key={y}>
          <rect x="6" y={y - 15} width="72" height="30" rx="15" {...line} />
          <path d={`M22 ${y}h34`} {...line} />
          <rect x="162" y={y - 15} width="72" height="30" rx="15" {...line} />
          <path d={`M178 ${y}h28`} {...line} />
        </g>
      ))}
      {pairs.map(([from, to]) => (
        <g key={`${from}-${to}`}>
          <path d={`M86 ${ys[from]} C120 ${ys[from]} 120 ${ys[to]} 154 ${ys[to]}`} {...line} />
          <circle cx="86" cy={ys[from]} r="4" fill="currentColor" />
          <circle cx="154" cy={ys[to]} r="4" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

// Sentence Builder: word blocks stacked like bricks, one being placed
function BlocksArt({ className }: ArtProps) {
  const blocks = [
    { x: 6, y: 112, w: 72 },
    { x: 86, y: 112, w: 56 },
    { x: 150, y: 112, w: 84 },
    { x: 30, y: 70, w: 92 },
    { x: 130, y: 70, w: 58 },
  ];
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
      {blocks.map((b) => (
        <g key={`${b.x}-${b.y}`}>
          <rect x={b.x} y={b.y} width={b.w} height="32" rx="8" {...line} />
          <path d={`M${b.x + 14} ${b.y + 16}h${b.w - 28}`} {...line} />
        </g>
      ))}
      {/* Empty slot and the block that is about to fill it */}
      <rect x="196" y="70" width="38" height="32" rx="8" {...line} strokeDasharray="6 7" />
      <g transform="rotate(-10 120 26)">
        <rect x="84" y="10" width="64" height="32" rx="8" {...line} />
        <path d="M98 26h36" {...line} />
      </g>
      <path d="M160 22 C190 18 212 34 214 58" {...line} strokeDasharray="2 9" />
      <path d="M206 52l8 8 7-9" {...line} />
    </svg>
  );
}

const art: Record<GameId, (props: ArtProps) => JSX.Element> = {
  typing: KeyboardArt,
  "word-guess": TilesArt,
  "vocab-match": MatchArt,
  "sentence-builder": BlocksArt,
};

/** The background picture for one game. */
export function GameArt({ id, className }: { id: GameId; className?: string }) {
  const Art = art[id];
  return <Art className={className} />;
}