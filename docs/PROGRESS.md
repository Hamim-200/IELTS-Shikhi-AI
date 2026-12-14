# Progress

Last updated: December 2026

## Status

Phase 1 (setup), Phase 2 (design system) and Phase 3 (public homepage) are finished.
Next: Phase 4 (authentication).

## Completed

### Phase 1: Project setup
- Project folder and local Git repository created (GitHub repo not created yet)
- Next.js app created in `web/` (TypeScript, Tailwind CSS, ESLint, App Router, `src/` directory)
- Documentation started in `docs/`

### Phase 2: Design system
- Royal blue palette, shadows, rounded corners, dark theme tokens (no dark toggle yet)
- Fonts: Plus Jakarta Sans (headings), Inter (body), Hind Siliguri (Bangla), Barlow Condensed (accent lines)
- shadcn/ui installed with Button, Input, Label, Card
- Temporary preview page at `/design-system` (to be deleted before launch)

### Phase 3: Public homepage
- Navbar with mobile menu, scroll glass effect and a two-part Log in / Register pill
- Hero: animated globe with a plane flying from Dhaka to London, Toronto, Sydney and New York
- Puzzle section: six learner problems as interlocking pieces, with the IELTS Shikhi AI piece hovering above the gap
- Roadmap section: start, foundation (stages 1-4), Basic English and IELTS tracks, goal, with animated connector lines
- Features section: pinned scroll story with stacked gradient cards (desktop) and a card list (mobile)
- FAQ section: 10 questions, animated accordion
- Reviews section: moving wall of demo reviews, clearly labelled as demo
- Footer: link columns, newsletter form (UI only), social icons, IELTS disclaimer
- Draft Terms of Service and Privacy Policy pages (noindex)
- "Opens soon" pages for Outline, Skills, Games, Pricing, Log in and Register
- Favicon and home-screen icon (white plane on royal blue)

### Reusable pieces
- Components: Section, SectionHeading, Reveal, Scribble, AuthButtons, ComingSoonPage, LegalPage, SocialLinks, NewsletterForm
- The `glass` style class and the `font-accent` class (in `globals.css`)
- All homepage wording lives in `web/src/content/home.ts`; site-wide settings and links in `web/src/config/site.ts`; legal text in `web/src/content/legal/`

## In progress
- Nothing

## Pending

### Phase 4: Authentication
- Decide the database setup (MongoDB Atlas) and how Better Auth connects to it
- Registration, login, logout, form validation (Zod + React Hook Form), protected routes
- Roles: Student, Teacher, Admin. No public Admin sign-up. Teacher approval rules to be discussed first.
- Real server action for the newsletter form
- Review system: student submits, status "pending", admin approves, then it appears in the reviews section

### Phase 5: Dashboard UI infrastructure
- Reusable sidebar, header, breadcrumbs, notifications, empty states, skeleton loaders
- Error pages: custom 404, global error, access denied
- Route groups for the marketing pages and the dashboards

### Later
- Learning content and question bank (research licensed sources, or write our own)
- AI features (choose a provider first)
- Stripe subscriptions (test mode first, server-side webhooks)
- Dark theme toggle
- Delete the `/design-system` page before launch

## Known issues and open decisions
- Newsletter form shows an honest "not live yet" message. It needs the backend (Phase 4).
- Reviews are demo placeholders. Real reviews need the backend and admin approval.
- Terms and Privacy are demo text. Placeholders to fill: governing law, contact email, minimum age, refund rules. A lawyer must review them before launch.
- Social links point to each platform's home page. Replace them with our own pages in `web/src/config/site.ts`.
- AI feedback is shown without a "Coming soon" tag in the features section, but it is not built yet. The roadmap IELTS card and one puzzle caption still say "Coming soon". Decide before launch.
- Nav links (Outline, Skills, Games, Pricing) lead to "opens soon" pages.
- Demo reviews and some marketing text mention features that are not built yet. Re-check all homepage wording before launch.
- Hero facts bar (4 IELTS skills, 2 languages, 12 learning stages) comes from our plan, not from user statistics.
- Browser extensions (for example ColorZilla) can cause a dev-only hydration warning. Handled with `suppressHydrationWarning` on `<body>`.

## Technical decisions
- One Next.js app in `web/` instead of separate frontend and backend folders; docs in `docs/`
- Package manager: npm. Run all npm and tsc commands inside `web/`, not the project root.
- Extra packages: motion (animations), d3-geo + topojson-client + world-atlas (hero globe; land data is public domain from Natural Earth), simple-icons (social brand icons; lucide-react no longer has brand logos). See `web/package.json` for exact versions.
- Swiper is not installed. We add it only if something genuinely needs a slider.
- Hero globe is drawn on a canvas, loaded only in the browser, and pauses when off-screen or when the tab is hidden
- Roadmap lines are measured from the real card positions (ResizeObserver) and drawn as SVG. Below 1024px they are replaced by simple vertical lines.
- Puzzle piece shapes are generated by code (`puzzle-geometry.ts`). Pieces never move on hover, only the caption changes.
- Features section: scroll distance per card is the `SCROLL_PER_ITEM` constant in `features-section.tsx`
- Next.js 16 refuses to prerender `new Date()`, so the copyright year is a setting in `site.ts`
- Legal pages render through one LegalPage template and are `noindex` until reviewed
- Favicon is generated by code (`src/app/icon.tsx`, `apple-icon.tsx`, `src/lib/brand-icon.tsx`)
- Everything respects reduced-motion settings

## Installed versions (December 2026)
- Node 22.12.0, npm 11.21.0, Git 2.47.1
- next 16.5.1, react / react-dom 19.3.1, tailwindcss 4.3.3, typescript 5.9

## How to check the project
From the `web/` folder:

```
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```