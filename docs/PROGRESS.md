# Progress

## Completed
- Project folder and local Git repository created
- Next.js app created in `web/` (TypeScript, Tailwind CSS, ESLint, App Router, src directory)
- Dev server verified at http://localhost:3000
- Phase 2 design system: royal blue palette, fonts (Plus Jakarta Sans, Inter, Hind Siliguri), shadows, dark theme tokens (no toggle yet)
- shadcn/ui installed with Button, Input, Label, Card
- Temporary preview page at /design-system (to be deleted before launch)
- Phase 2 design system: royal blue palette, fonts (Plus Jakarta Sans, Inter, Hind Siliguri), shadows, dark theme tokens (no toggle yet)
- shadcn/ui installed with Button, Input, Label, Card
- Temporary preview page at /design-system (to be deleted before launch)
- Phase 3, Batch 1 (partly): navbar with mobile menu, animated hero (globe with flying plane), "opens soon" pages for Outline, Skills, Games, Pricing, Log in, Register
- Phase 3, Batch 1 finished: footer (link columns, newsletter form UI, social icons, IELTS disclaimer), draft Terms of Service and Privacy Policy pages, accent font (Barlow Condensed) for hero subtitle and footer tagline

## In progress
- Project documentation and environment variable setup

## Pending
- Phase 3, rest of Batch 1: footer
- Phase 3, Batch 2: choose-your-path, Basic English journey, IELTS preparation sections
- Phase 3, Batch 3: why us, how it works, AI preview, free demo, FAQ, final call to action
- Phase 4: Authentication
- Phase 5: Dashboard UI shell

## Known bugs
- None. Note: a hydration warning in dev can be caused by browser extensions like ColorZilla. It is handled with suppressHydrationWarning on <body>.
- Newsletter form does not save emails yet (honest "not live" message). Needs backend (Phase 4).
- Terms and Privacy are demo text with placeholders (governing law, contact email, minimum age, refund rules). Need lawyer review before launch.
- Social links point to platform home pages. Replace with our own pages in src/config/site.ts.

## Technical decisions
- One Next.js app in `web/` instead of separate frontend and backend folders
- Package manager: npm
- Extra packages: motion (animations), d3-geo + topojson-client + world-atlas (hero globe, land data is public domain from Natural Earth)
- Hero globe is drawn on a canvas, loaded only in the browser, and pauses when off-screen or when the tab is hidden
- Site text, nav links, auth links and hero routes live in web/src/config/site.ts
- Reusable pieces: AuthButtons, ComingSoonPage, the "glass" style class in globals.css
- Nav links and auth buttons lead to "opens soon" pages until those features are built
- Extra package: simple-icons (CC0) for social brand icons, because lucide-react no longer includes brand logos
- Next.js 16 refuses to prerender `new Date()` in a page, so the copyright year is a setting in site.ts
- Legal text lives in src/content/legal and renders through one LegalPage template; legal pages are noindex until reviewed

## Installed versions (Dec 2026)
- Node 22.12.0, npm 11.21.0, Git 2.47.1
- next 16.5.1, react / react-dom 19.3.1, tailwindcss 4.3.3, typescript 5.9