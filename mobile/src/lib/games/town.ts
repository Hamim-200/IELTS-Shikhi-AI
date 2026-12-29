// Same as web/src/lib/games/sentence-builder/town.ts on the website: change both together.
// The town of Sentence Builder. Every finished set of five sentences adds the next building.

export type Building = {
  name: string;
  /** Written above the door. */
  sign: string;
  wall: string;
  trim: string;
  width: number;
  windows: "square" | "arch" | "wide" | "round";
  roof: "gable" | "flat" | "dome" | "clock" | "mast" | "garden";
};

export const BUILDINGS: Building[] = [
  { name: "Family house", sign: "HOME", wall: "#ff9d6c", trim: "#c2452d", width: 84, windows: "square", roof: "gable" },
  { name: "Tea house", sign: "TEA", wall: "#5cc49a", trim: "#17694f", width: 90, windows: "arch", roof: "garden" },
  { name: "School", sign: "SCHOOL", wall: "#ffd05c", trim: "#a5641b", width: 112, windows: "wide", roof: "clock" },
  { name: "Bakery", sign: "BAKERY", wall: "#ff9dbb", trim: "#a62c58", width: 88, windows: "round", roof: "flat" },
  { name: "Bookshop", sign: "BOOKS", wall: "#7fa6ff", trim: "#28469b", width: 86, windows: "arch", roof: "gable" },
  { name: "Clinic", sign: "CLINIC", wall: "#f4f7ff", trim: "#2c8fb0", width: 104, windows: "wide", roof: "flat" },
  { name: "Cinema", sign: "CINEMA", wall: "#a884e8", trim: "#5a2e9c", width: 108, windows: "round", roof: "mast" },
  { name: "Library", sign: "LIBRARY", wall: "#f0dcc0", trim: "#7b5636", width: 114, windows: "arch", roof: "dome" },
  { name: "Hotel", sign: "HOTEL", wall: "#4fc3d9", trim: "#14606f", width: 92, windows: "square", roof: "garden" },
  { name: "Train station", sign: "STATION", wall: "#ff7f6b", trim: "#8e2b26", width: 116, windows: "arch", roof: "clock" },
  { name: "Radio station", sign: "RADIO", wall: "#c5dc62", trim: "#58711a", width: 82, windows: "round", roof: "mast" },
  { name: "University", sign: "UNIVERSITY", wall: "#ffb84d", trim: "#93430f", width: 118, windows: "wide", roof: "dome" },
];

/** The building after this many finished ones. After the last one a new street starts. */
export const buildingAt = (finished: number) => BUILDINGS[finished % BUILDINGS.length];

/** Sentences in one building: one for each floor. */
export const FLOORS = 5;

/** How many bricks are right, counted from the start of the sentence. */
export function rightFromStart(placed: string[], bricks: string[]) {
  const wrong = placed.findIndex((text, i) => text !== bricks[i]);
  return wrong < 0 ? placed.length : wrong;
}
