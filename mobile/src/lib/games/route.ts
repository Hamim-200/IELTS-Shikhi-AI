// Same as web/src/lib/games/word-guess/route.ts on the website: change both together.
// The trip of Word Guess: every finished session flies the player to the next city.

export type City = { name: string; code: string };

/** The codes are the real airport codes. The trip starts and ends in Dhaka. */
export const CITIES: City[] = [
  { name: "Dhaka", code: "DAC" },
  { name: "Kolkata", code: "CCU" },
  { name: "Dubai", code: "DXB" },
  { name: "Istanbul", code: "IST" },
  { name: "Rome", code: "FCO" },
  { name: "Paris", code: "CDG" },
  { name: "London", code: "LHR" },
  { name: "Dublin", code: "DUB" },
  { name: "New York", code: "JFK" },
  { name: "Toronto", code: "YYZ" },
  { name: "Vancouver", code: "YVR" },
  { name: "Auckland", code: "AKL" },
  { name: "Sydney", code: "SYD" },
  { name: "Singapore", code: "SIN" },
  { name: "Tokyo", code: "HND" },
];

/** Where the player flies after this many finished sessions. After Tokyo the trip goes home and starts again. */
export function flightRoute(flights: number) {
  return { from: CITIES[flights % CITIES.length], to: CITIES[(flights + 1) % CITIES.length] };
}
