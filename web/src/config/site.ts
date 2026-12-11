// One place for site-wide text and settings.
// Edit wording here instead of hunting through components.

export type GeoPoint = [lon: number, lat: number];

export const siteConfig = {
  name: "IELTS Shikhi AI",
  description:
    "Learn English from the alphabet to advanced level and prepare for the IELTS exam, with explanations in Bangla and English.",
  // Keep this to 4 or 5 links. Each one has its own page (for now a "coming soon" page).
  nav: [
    { label: "Outline", href: "/outline" },
    { label: "Skills", href: "/skills" },
    { label: "Games", href: "/games" },
    { label: "Pricing", href: "/pricing" },
  ],
  // Where the Log in and Register buttons go.
  auth: {
    login: { label: "Log in", href: "/login" },
    register: { label: "Register", href: "/register" },
  },
} as const;

// The hero animation: a plane flies from the origin to each destination in turn.
export const heroOrigin: { city: string; coords: GeoPoint } = {
  city: "Dhaka",
  coords: [90.4125, 23.8103],
};

// "focus" is the word shown in the hero headline: "Practice {focus}."
export const heroRoutes: { city: string; focus: string; coords: GeoPoint }[] = [
  { city: "London", focus: "your English", coords: [-0.1276, 51.5072] },
  { city: "Toronto", focus: "listening", coords: [-79.3832, 43.6532] },
  { city: "Sydney", focus: "writing", coords: [151.2093, -33.8688] },
  { city: "New York", focus: "mock tests", coords: [-74.006, 40.7128] },
];