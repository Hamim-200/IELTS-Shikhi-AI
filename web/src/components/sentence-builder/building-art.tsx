import type { ReactNode } from "react";
import { FLOORS } from "@/lib/games/sentence-builder/types";
import type { Building } from "@/lib/games/sentence-builder/town";

// The buildings of the town, drawn as SVG parts. The ground is at y = 0 and the building grows up (negative y).

export const FLOOR_HEIGHT = 24;
const dark = "#101c3d";

function Window({ kind, x, y, lit }: { kind: Building["windows"]; x: number; y: number; lit: boolean }) {
  const glass = { fill: lit ? "#fff3b0" : "#cfe6ff", stroke: dark, strokeWidth: 1.4 };
  if (kind === "round") return <circle cx={x} cy={y} r="6" {...glass} />;
  if (kind === "arch") return <path d={`M${x - 5} ${y + 7}v-8a5 5 0 0 1 10 0v8Z`} {...glass} />;
  const half = kind === "wide" ? 8 : 5.5;
  return <path d={`M${x - half} ${y - 6}h${half * 2}v12h${-half * 2}ZM${x} ${y - 6}v12`} {...glass} />;
}

/** One floor. The lowest one has the door and the sign. */
export function Floor({ type, floor, lit }: { type: Building; floor: number; lit: boolean }) {
  const { width: w, wall, trim } = type;
  const top = -(floor + 1) * FLOOR_HEIGHT;
  const spots = type.windows === "wide" ? [-0.3, 0, 0.3] : [-0.34, -0.12, 0.12, 0.34];
  return (
    <g>
      <rect x={-w / 2} y={top} width={w} height={FLOOR_HEIGHT} fill={wall} stroke={dark} strokeWidth="2" />
      <rect x={w / 2 - 9} y={top + 1} width="8" height={FLOOR_HEIGHT - 2} fill={dark} opacity="0.12" />
      {floor === 0 ? (
        <>
          <rect x="-8" y="-15" width="16" height="15" fill={trim} stroke={dark} strokeWidth="1.6" />
          <circle cx="4" cy="-7" r="1.2" fill="#fff" />
          {[-0.34, 0.34].map((at) => <Window key={at} kind="square" x={at * w} y={-9} lit={lit} />)}
          <rect x={-w / 2 - 3} y={-FLOOR_HEIGHT - 1} width={w + 6} height="9" rx="2" fill={trim} stroke={dark} strokeWidth="1.6" />
          <text x="0" y={-FLOOR_HEIGHT + 6} textAnchor="middle" fontSize="7.5" fontWeight="800" letterSpacing="1" fill="#fff" className="font-accent">{type.sign}</text>
        </>
      ) : (
        spots.map((at) => <Window key={at} kind={type.windows} x={at * w} y={top + 13} lit={lit} />)
      )}
    </g>
  );
}

/** The roof, with its lower edge at y = 0. A flag shows that there was no mistake. */
export function Roof({ type, flag }: { type: Building; flag: boolean }) {
  const { width: w, trim, wall } = type;
  const line = { stroke: dark, strokeWidth: 2, strokeLinejoin: "round" as const };
  const shapes: Record<Building["roof"], { art: ReactNode; top: number }> = {
    gable: { top: -28, art: <path d={`M${-w / 2 - 6} 0L0 -28L${w / 2 + 6} 0Z`} fill={trim} {...line} /> },
    flat: { top: -8, art: <rect x={-w / 2 - 4} y="-8" width={w + 8} height="8" fill={trim} {...line} /> },
    dome: { top: -34, art: <><path d={`M${-w * 0.3} -6a${w * 0.3} 28 0 0 1 ${w * 0.6} 0Z`} fill={trim} {...line} /><rect x={-w / 2 - 4} y="-6" width={w + 8} height="6" fill={wall} {...line} /></> },
    clock: { top: -34, art: <><path d="M-16 -4V-24L0 -34L16 -24V-4Z" fill={wall} {...line} /><circle cx="0" cy="-17" r="7.5" fill="#fff" {...line} strokeWidth={1.6} /><path d="M0 -22V-17L4 -15" fill="none" {...line} strokeWidth={1.6} /><rect x={-w / 2 - 4} y="-6" width={w + 8} height="6" fill={trim} {...line} /></> },
    mast: { top: -8, art: <><path d={`M${w * 0.22} -8L${w * 0.32} -36L${w * 0.42} -8M${w * 0.25} -17h${w * 0.14}`} fill="none" {...line} /><circle cx={w * 0.32} cy="-37" r="3" fill="#ff5a4f" {...line} strokeWidth={1.4} /><rect x={-w / 2 - 4} y="-8" width={w + 8} height="8" fill={trim} {...line} /></> },
    garden: { top: -7, art: <>{[-0.32, -0.08, 0.26].map((at, i) => <ellipse key={at} cx={at * w} cy="-13" rx="11" ry={9 + i * 2} fill={i % 2 ? "#3f9d57" : "#5dbb6c"} {...line} strokeWidth={1.6} />)}<rect x={-w / 2 - 4} y="-7" width={w + 8} height="7" fill={trim} {...line} /></> },
  };
  const { art, top } = shapes[type.roof];
  return (
    <g>
      {flag && <path d={`M0 ${top}v-20M0 ${top - 20}l16 5l-16 5Z`} fill="#f5a524" {...line} />}
      {art}
    </g>
  );
}

/** A finished building. */
export function WholeBuilding({ type, flag }: { type: Building; flag: boolean }) {
  return (
    <g>
      {Array.from({ length: FLOORS }, (_, floor) => <Floor key={floor} type={type} floor={floor} lit />)}
      <g transform={`translate(0 ${-FLOORS * FLOOR_HEIGHT})`}><Roof type={type} flag={flag} /></g>
    </g>
  );
}
