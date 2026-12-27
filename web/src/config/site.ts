// One place for site-wide text and settings.
// Edit wording here instead of hunting through components.

export type GeoPoint = [lon: number, lat: number];

export const siteConfig = {
  name: "IELTS Shikhi AI",
  description:
    "Learn English from the alphabet to advanced level and prepare for the IELTS exam, with explanations in Bangla and English.",
  // Keep this to 5 or 6 links. Each one has its own page (for now a "coming soon" page).
  nav: [
    { label: "Home", href: "/" },
    { label: "Outline", href: "/outline" },
    { label: "Level Check", href: "/level-check" },
    { label: "Games", href: "/games" },
    { label: "Free Resources", href: "/free-resources" },
    { label: "Pricing", href: "/pricing" },
  ],
  // Where the Log in and Register buttons go.
  auth: {
    login: { label: "Log in", href: "/login" },
    register: { label: "Register", href: "/register" },
  },
  // Shown in the navbar once someone is signed in.
  account: {
    dashboard: { label: "Dashboard", href: "/dashboard" },
    profile: { label: "Edit profile", href: "/dashboard/profile" },
    approvals: { label: "Approvals", href: "/dashboard/approvals" },
  },
  tagline: "From the first letter to IELTS, step by step.",
  // Shown in the footer. Update once a year.
  copyrightYear: 2026,
  // Shown in the footer.
  legal: [
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Refund Policy", href: "/refund" },
  ],
  // Placeholder links to the platforms' home pages. Replace with our own pages later.
  social: [
    { id: "facebook", label: "Facebook", href: "https://www.facebook.com" },
    { id: "instagram", label: "Instagram", href: "https://www.instagram.com" },
    { id: "youtube", label: "YouTube", href: "https://www.youtube.com" },
    { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com" },
  ],
  disclaimer:
    "IELTS is a trademark of the IELTS Partners (the British Council, IDP: IELTS Australia and Cambridge University Press & Assessment). IELTS Shikhi AI is an independent learning platform and is not affiliated with or endorsed by them. We help you prepare, but we cannot guarantee exam results.",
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