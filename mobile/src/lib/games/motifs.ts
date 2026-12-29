// Same as web/src/lib/games/vocab-match/motifs.ts on the website: change both together.
// The pictures of the quilt, drawn in a 100 by 100 box. Every finished set sews the next one.
// They are common motifs of nakshi kantha, the stitched quilts of Bengal.

/** The five threads. Pairs, patches and spools all use them. */
export const THREADS = ["#ffc233", "#ff8fb1", "#8fd0ff", "#b9e769", "#ffa071"] as const;
export const GOLD = "#ffd75e";

/** fill: also coloured inside. */
type Shape = { d: string; thread: number; fill?: boolean };
export type Motif = { name: string; shapes: Shape[] };

/** The same shape several times around the middle. */
const around = (count: number, draw: (angle: (x: number, y: number) => string) => string, thread: number, fill = true, turn = 0): Shape[] =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) / count) * Math.PI * 2;
    const at = (x: number, y: number) => `${(50 + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(50 + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`;
    return { d: draw(at), thread, fill };
  });
const petal = (length: number, width: number, start = 0) => (at: (x: number, y: number) => string) =>
  `M${at(0, -start)}C${at(-width, -start - (length - start) * 0.4)} ${at(-width * 0.7, -length * 0.85)} ${at(0, -length)}C${at(width * 0.7, -length * 0.85)} ${at(width, -start - (length - start) * 0.4)} ${at(0, -start)}Z`;
const circle = (x: number, y: number, r: number, thread: number, fill = true): Shape => ({ d: `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`, thread, fill });

export const MOTIFS: Motif[] = [
  { name: "Lotus", shapes: [...around(8, petal(42, 12, 12), 1), ...around(8, petal(27, 7, 12), 0, true, 0.5), circle(50, 50, 8, 3)] },
  { name: "Fish", shapes: [
    { d: "M12 50C24 26 54 24 72 48C54 76 24 74 12 50Z", thread: 2, fill: true },
    { d: "M70 48L90 30C86 44 86 54 90 68L70 50Z", thread: 4, fill: true },
    { d: "M34 32C42 42 42 58 34 67M46 31C54 42 54 58 46 68M58 36C63 45 63 54 58 63", thread: 0 },
    circle(24, 46, 3, 0),
    { d: "M40 27C46 14 56 16 60 30", thread: 4, fill: true },
  ] },
  { name: "Sun", shapes: [...around(12, petal(43, 6, 23), 4), circle(50, 50, 20, 0), circle(50, 50, 10, 4)] },
  { name: "Kalka", shapes: [
    { d: "M46 90C14 84 14 44 40 34C58 27 62 16 52 8C82 10 90 44 78 66C71 80 60 91 46 90Z", thread: 1, fill: true },
    { d: "M48 78C28 74 30 50 46 46C60 42 68 34 68 26C76 42 72 60 64 68C60 74 54 79 48 78Z", thread: 0, fill: true },
    circle(51, 61, 6, 2),
  ] },
  { name: "Boat", shapes: [
    { d: "M8 58C28 68 72 68 92 54C86 76 70 82 50 82C30 82 14 76 8 58Z", thread: 4, fill: true },
    { d: "M46 62V12C70 20 78 38 76 56C66 60 56 61 46 62Z", thread: 0, fill: true },
    { d: "M40 62V24C28 32 22 44 22 58C28 60 34 61 40 62Z", thread: 1, fill: true },
    { d: "M8 92C16 86 24 86 32 92S48 98 56 92S72 86 80 92S90 96 94 92", thread: 2 },
  ] },
  { name: "Butterfly", shapes: [
    { d: "M48 48C34 12 6 14 10 38C12 52 34 54 48 50Z", thread: 2, fill: true },
    { d: "M52 48C66 12 94 14 90 38C88 52 66 54 52 50Z", thread: 2, fill: true },
    { d: "M48 53C28 54 14 68 24 82C36 92 46 72 49 57Z", thread: 1, fill: true },
    { d: "M52 53C72 54 86 68 76 82C64 92 54 72 51 57Z", thread: 1, fill: true },
    circle(26, 35, 6, 0), circle(74, 35, 6, 0),
    { d: "M50 34V78M49 34C46 24 42 20 36 18M51 34C54 24 58 20 64 18", thread: 0 },
  ] },
  { name: "Leaf", shapes: [
    { d: "M50 92C10 72 14 32 50 8C86 32 90 72 50 92Z", thread: 3, fill: true },
    { d: "M50 96V20M50 40L34 30M50 40L66 30M50 56L28 44M50 56L72 44M50 72L32 60M50 72L68 60", thread: 0 },
  ] },
  { name: "Wheel", shapes: [circle(50, 50, 42, 4), circle(50, 50, 31, 0), ...around(8, (at) => `M${at(0, -9)}L${at(0, -31)}`, 2, false), circle(50, 50, 9, 1)] },
  { name: "Kite", shapes: [
    { d: "M50 6L82 38L50 76L18 38Z", thread: 1, fill: true },
    { d: "M50 6V76M18 38C34 26 66 26 82 38", thread: 0 },
    { d: "M50 76C40 82 60 88 50 96", thread: 2 },
    { d: "M50 76L38 88H62Z", thread: 0, fill: true },
  ] },
  { name: "Bird", shapes: [
    { d: "M14 40C20 24 38 22 44 36C54 46 72 44 92 28C88 58 70 76 48 74C28 72 20 58 24 46Z", thread: 3, fill: true },
    { d: "M46 50C58 52 70 48 78 42C74 58 62 66 50 62C44 60 42 54 46 50Z", thread: 0, fill: true },
    { d: "M14 40L4 44L22 47", thread: 4, fill: true },
    circle(30, 36, 2.5, 4),
    { d: "M42 74L38 90M52 74L52 90M32 91H60", thread: 4 },
  ] },
  { name: "Moon", shapes: [
    { d: "M62 10C36 12 18 32 20 56C22 80 44 94 68 88C50 82 42 66 42 50C42 32 48 18 62 10Z", thread: 0, fill: true },
    { d: "M74 28L78 38L89 39L81 46L84 57L74 51L64 57L67 46L59 39L70 38Z", thread: 2, fill: true },
    circle(72, 72, 3, 1), circle(60, 66, 2, 4),
  ] },
  { name: "Tree of life", shapes: [
    { d: "M50 94C54 76 54 62 50 48C46 62 46 76 50 94Z", thread: 4, fill: true },
    { d: "M50 62C36 60 26 52 22 40M50 62C64 60 74 52 78 40M50 50C42 44 38 34 38 24M50 50C58 44 62 34 62 24M50 48V14", thread: 4 },
    circle(20, 34, 8, 3), circle(80, 34, 8, 3), circle(36, 18, 8, 0), circle(64, 18, 8, 0), circle(50, 10, 7, 1), circle(24, 58, 7, 1), circle(76, 58, 7, 1),
    { d: "M20 95H80", thread: 0 },
  ] },
];

/** The patch after this many finished sets. After the last one a new quilt starts. */
export const motifAt = (patches: number) => MOTIFS[patches % MOTIFS.length];
