import type { ReactNode } from "react";
import { Circle, Ellipse, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { FLOORS, type Building } from "@/lib/games/town";
import { font } from "@/lib/theme";

// The buildings of the town, the same drawings as building-art.tsx on the website.
// The ground is at y = 0 and the building grows up (negative y).

export const FLOOR_HEIGHT = 24;
const dark = "#101c3d";

function Window({ kind, x, y, lit }: { kind: Building["windows"]; x: number; y: number; lit: boolean }) {
  const glass = { fill: lit ? "#fff3b0" : "#cfe6ff", stroke: dark, strokeWidth: 1.4 };
  if (kind === "round") return <Circle cx={x} cy={y} r={6} {...glass} />;
  if (kind === "arch") return <Path d={`M${x - 5} ${y + 7}v-8a5 5 0 0 1 10 0v8Z`} {...glass} />;
  const half = kind === "wide" ? 8 : 5.5;
  return <Path d={`M${x - half} ${y - 6}h${half * 2}v12h${-half * 2}ZM${x} ${y - 6}v12`} {...glass} />;
}

/** One floor. The lowest one has the door and the sign. */
export function Floor({ type, floor }: { type: Building; floor: number }) {
  const { width: w, wall, trim } = type;
  const top = -(floor + 1) * FLOOR_HEIGHT;
  const spots = type.windows === "wide" ? [-0.3, 0, 0.3] : [-0.34, -0.12, 0.12, 0.34];
  return (
    <G>
      <Rect x={-w / 2} y={top} width={w} height={FLOOR_HEIGHT} fill={wall} stroke={dark} strokeWidth={2} />
      <Rect x={w / 2 - 9} y={top + 1} width={8} height={FLOOR_HEIGHT - 2} fill={dark} opacity={0.12} />
      {floor === 0 ? (
        <>
          <Rect x={-8} y={-15} width={16} height={15} fill={trim} stroke={dark} strokeWidth={1.6} />
          <Circle cx={4} cy={-7} r={1.2} fill="#fff" />
          {[-0.34, 0.34].map((at) => <Window key={at} kind="square" x={at * w} y={-9} lit />)}
          <Rect x={-w / 2 - 3} y={-FLOOR_HEIGHT - 1} width={w + 6} height={9} rx={2} fill={trim} stroke={dark} strokeWidth={1.6} />
          <SvgText x={0} y={-FLOOR_HEIGHT + 6} textAnchor="middle" fontSize={7.5} letterSpacing={1} fill="#fff" fontFamily={font.accent}>{type.sign}</SvgText>
        </>
      ) : (
        spots.map((at) => <Window key={at} kind={type.windows} x={at * w} y={top + 13} lit />)
      )}
    </G>
  );
}

/** The roof, with its lower edge at y = 0. A flag shows that there was no mistake. */
export function Roof({ type, flag }: { type: Building; flag: boolean }) {
  const { width: w, trim, wall } = type;
  const line = { stroke: dark, strokeWidth: 2, strokeLinejoin: "round" as const };
  const thin = { ...line, strokeWidth: 1.6 };
  const shapes: Record<Building["roof"], { art: ReactNode; top: number }> = {
    gable: { top: -28, art: <Path d={`M${-w / 2 - 6} 0L0 -28L${w / 2 + 6} 0Z`} fill={trim} {...line} /> },
    flat: { top: -8, art: <Rect x={-w / 2 - 4} y={-8} width={w + 8} height={8} fill={trim} {...line} /> },
    dome: { top: -34, art: <><Path d={`M${-w * 0.3} -6a${w * 0.3} 28 0 0 1 ${w * 0.6} 0Z`} fill={trim} {...line} /><Rect x={-w / 2 - 4} y={-6} width={w + 8} height={6} fill={wall} {...line} /></> },
    clock: { top: -34, art: <><Path d="M-16 -4V-24L0 -34L16 -24V-4Z" fill={wall} {...line} /><Circle cx={0} cy={-17} r={7.5} fill="#fff" {...thin} /><Path d="M0 -22V-17L4 -15" fill="none" {...thin} /><Rect x={-w / 2 - 4} y={-6} width={w + 8} height={6} fill={trim} {...line} /></> },
    mast: { top: -8, art: <><Path d={`M${w * 0.22} -8L${w * 0.32} -36L${w * 0.42} -8M${w * 0.25} -17h${w * 0.14}`} fill="none" {...line} /><Circle cx={w * 0.32} cy={-37} r={3} fill="#ff5a4f" stroke={dark} strokeWidth={1.4} /><Rect x={-w / 2 - 4} y={-8} width={w + 8} height={8} fill={trim} {...line} /></> },
    garden: { top: -7, art: <>{[-0.32, -0.08, 0.26].map((at, i) => <Ellipse key={at} cx={at * w} cy={-13} rx={11} ry={9 + i * 2} fill={i % 2 ? "#3f9d57" : "#5dbb6c"} {...thin} />)}<Rect x={-w / 2 - 4} y={-7} width={w + 8} height={7} fill={trim} {...line} /></> },
  };
  const { art, top } = shapes[type.roof];
  return (
    <G>
      {flag && <Path d={`M0 ${top}v-20M0 ${top - 20}l16 5l-16 5Z`} fill="#f5a524" {...line} />}
      {art}
    </G>
  );
}

/** A finished building. */
export function WholeBuilding({ type, flag }: { type: Building; flag: boolean }) {
  return (
    <G>
      {Array.from({ length: FLOORS }, (_, floor) => <Floor key={floor} type={type} floor={floor} />)}
      <G y={-FLOORS * FLOOR_HEIGHT}><Roof type={type} flag={flag} /></G>
    </G>
  );
}
