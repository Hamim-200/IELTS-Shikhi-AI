// Shapes for the puzzle wheel. Everything is drawn as if a piece sat at the very top of a big
// ring, and each piece is then rotated around the ring's center to its place.

type TabKind = "flat" | "knob" | "socket";

export const VIEW = { width: 1200, height: 640 };

const CX = 600;
const CY = 900; // the ring's center sits far below the visible area, so we only see its top
const RI = 470; // inner radius of the ring
const RO = 800; // outer radius of the ring
const RT = 705; // distance from the center where the tabs sit
const NECK = 18; // half width of a tab's neck
const HEAD = 36; // half width of a tab's round head

export const RING = { cx: CX, cy: CY };

// Where the icon and text go inside a piece (in the un-rotated piece).
export const CONTENT = { iconTop: 250, iconSize: 36, textTop: 322, lineHeight: 25 };

const RAD = Math.PI / 180;
type Pair = [number, number];

// A point on the ring: distance r from the center, angle deg from straight up.
const pt = (r: number, deg: number): Pair => [
  CX + r * Math.sin(deg * RAD),
  CY - r * Math.cos(deg * RAD),
];
const fmt = ([x, y]: Pair) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// One straight side of a piece, with an optional round tab (a knob that sticks out,
// or a socket that dents in).
function edge(deg: number, outward: boolean, kind: TabKind, side: "left" | "right"): string {
  const end = pt(outward ? RO : RI, deg);
  if (kind === "flat") return `L ${fmt(end)}`;

  // Which way the tab points along the ring: a knob points away from its piece.
  const dir = (side === "right" ? 1 : -1) * (kind === "knob" ? 1 : -1);
  const a = deg * RAD;
  const tangent: Pair = [Math.cos(a), Math.sin(a)];

  // u runs along the edge, v sticks out from it.
  const P = (u: number, v: number): string => {
    const [x, y] = pt(RT + (outward ? u : -u), deg);
    return fmt([x + dir * v * tangent[0], y + dir * v * tangent[1]]);
  };

  return [
    `L ${P(-NECK, 0)}`,
    `C ${P(-NECK, 16)} ${P(-HEAD, 12)} ${P(-HEAD, 38)}`,
    `C ${P(-HEAD, 64)} ${P(HEAD, 64)} ${P(HEAD, 38)}`,
    `C ${P(HEAD, 12)} ${P(NECK, 16)} ${P(NECK, 0)}`,
    `L ${fmt(end)}`,
  ].join(" ");
}

// The outline of one piece, `half` degrees wide on each side of straight up.
function piecePath(half: number, left: TabKind, right: TabKind): string {
  return [
    `M ${fmt(pt(RI, -half))}`,
    edge(-half, true, left, "left"),
    `A ${RO} ${RO} 0 0 1 ${fmt(pt(RO, half))}`,
    edge(half, false, right, "right"),
    `A ${RI} ${RI} 0 0 0 ${fmt(pt(RI, -half))}`,
    "Z",
  ].join(" ");
}

/** The ring's inner and outer edge, for the shadow behind the pieces. */
export const BAND = { inner: RI, outer: RO };

// The seven pieces, three times around, fill the whole ring. So the wheel can turn on and on.
export const SLOTS = 21;
export const STEP = 360 / SLOTS;

/** Every piece has a knob on the right that fits the socket of the next one. */
export const PIECE = piecePath(STEP / 2, "socket", "knob");
