# Progress

## Completed
- Project folder and local Git repository created
- Next.js app created in `web/` (TypeScript, Tailwind CSS, ESLint, App Router, src directory)
- Dev server verified at http://localhost:3000
- Phase 2 design system: royal blue palette, fonts (Plus Jakarta Sans, Inter, Hind Siliguri), shadows, dark theme tokens (no toggle yet)
- shadcn/ui installed with Button, Input, Label, Card
- Temporary preview page at /design-system (to be deleted before launch)

## In progress
- Project documentation and environment variable setup

## Pending
- Public homepage
- Authentication
- Dashboard UI shell

## Known bugs
- None. Note: a hydration warning in dev can be caused by browser extensions like ColorZilla. It is handled with suppressHydrationWarning on <body>.

## Technical decisions
- One Next.js app in `web/` instead of separate frontend and backend folders
- Package manager: npm


## Installed versions (Dec 2026)
- Node 22.12.0, npm 11.21.0, Git 2.47.1
- next 16.5.1, react / react-dom 19.3.1, tailwindcss 4.3.3, typescript 5.9