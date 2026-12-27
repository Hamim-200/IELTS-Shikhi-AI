# Progress

Last updated: December 22, 2026

## Status

Phase 1 to 3 are finished, and Phase 4 (authentication) is built: register, login, Google, admin approval and the approval email.
Phase 5 is built: every sidebar page for students, teachers and the admin works.
Next: level check quiz and the three remaining games.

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
- Puzzle wheel: six learner problems and the IELTS Shikhi AI piece on a wheel. Click a piece and the wheel rolls it to the middle, with the answer below
- Roadmap section: start, foundation (stages 1-4), Basic English and IELTS tracks, goal, with animated connector lines
- Features section: pinned scroll story with stacked gradient cards (desktop) and a card list (mobile)
- FAQ section: 10 questions, animated accordion
- Reviews section: only approved reviews from students and teachers. Hidden while there are none, a moving wall from eight
- Footer: link columns, newsletter form (UI only), social icons, IELTS disclaimer
- Draft Terms of Service and Privacy Policy pages (noindex)
- "Opens soon" pages for Skills, Games, Pricing, Log in and Register
- Favicon and home-screen icon (white plane on royal blue)

### Outline page (`/outline`)
- Dark page with the heading "Our detailed outline" and a short subtext (no back button or extra labels, the navbar covers navigation)
- Gradient pill toggle: "The Basic English Journey" / "Path to IELTS"
- Step-by-step list instead of boxes:
  - Basic English: 12 stages in 3 phases (Build your foundation, Grow your core skills, Level up)
  - Path to IELTS: 10 steps in 3 phases (Know the test, Train each module, Test and improve), for Academic and General Training
- "On this page" side list (desktop, 1024px and up): the line is solid behind the reader and dashed ahead, and a plane flies down to the current step while scrolling. Clicking a row scrolls to that step.
- On phones the plane moves along the list's own timeline instead
- Finish card for each track: Basic English has a "Continue to Path to IELTS" button, and IELTS has "Get started" plus the no-guarantee line
- All wording lives in `web/src/content/outline.ts`. It never promises a band score.
- IELTS timings checked against the British Council and Cambridge test-format pages (December 2026)

### Navigation and layout
- Navbar and Footer now live once in `web/src/app/layout.tsx`, so they stay on screen and pages no longer seem to reload when you change routes. Pages must not add their own Navbar or Footer.
- "Home" link added as the first navbar item (also shows in the mobile menu and footer)
- The navbar highlights the link of the current page
- Games route fixed: folder renamed from `src/app/game` to `src/app/games`, so it matches the `/games` link

### Reusable pieces
- Components: Section, SectionHeading, Reveal, Scribble, AuthButtons, ComingSoonPage, LegalPage, SocialLinks, NewsletterForm
- Outline components in `web/src/components/outline/` (toggle, side list, steps, explorer) and the `useActiveSection` hook in `web/src/hooks/`
- The `glass` style class and the `font-accent` class (in `globals.css`)
- All homepage wording lives in `web/src/content/home.ts`; Outline wording in `web/src/content/outline.ts`; site-wide settings and links in `web/src/config/site.ts`; legal text in `web/src/content/legal/`

### Homepage additions and 404
- "Find your starting stage" section after the roadmap (`level-check-section.tsx`): short pitch, three points, button to `/level-check`, and a picture of the 12 stages with a clearly labelled example result
- Final call-to-action band above the footer (`final-cta.tsx`): "Start from your level today", a Bangla line, Register and "Find your starting stage" buttons, and the no-guarantee line
- `/level-check` page, "opens soon" for now (quiz questions to be added later)
- Custom 404 page (`app/not-found.tsx`) in the site's dark style, with Back to home and See the outline buttons
- Wording for both sections in `web/src/content/home.ts` (`levelCheck`, `finalCta`)

### Games page (`/games`)
- Dark header "Learn English by playing", then 4 big game cards (soft gradient, coloured title, faint line drawing in the background)
- Games: Typing Speed Test, Word Guess, Vocabulary Match, Sentence Builder. Each card says what it helps with for IELTS and shows an "Opens soon" tag
- Each card opens its own page (`/games/typing-speed-test`, `/games/word-guess`, `/games/vocabulary-match`, `/games/sentence-builder`), "opens soon" for now, with a Back to games button
- All wording in `web/src/content/games.ts`; cards in `web/src/components/games/`
- `ComingSoonPage` now takes an optional `back` button (default: Back to home)

### Phase 4, stage 1: Auth setup
- MongoDB Atlas (free cluster) with the official `mongodb` driver (no Mongoose), shared connection in `web/src/lib/db/mongodb.ts`
- Better Auth 1.7 with email + password and Google, config in `web/src/lib/auth/auth.ts`, API at `/api/auth/*`
- Extra user fields: role, status (pending / approved / rejected), phone, institution, termsAcceptedAt, approvedAt
- Safety rules on the server: nobody can register as admin or with the admin email, every new account starts "pending", users can't change their own role or approval
- One admin account from `.env.local`, created by `npm run seed:admin`
- `src/proxy.ts` sends signed-out visitors from /dashboard, /profile, /complete-profile and /admin to /login
- Form rules (Zod) in `web/src/lib/validations/auth.ts`

### Phase 4, stage 2: Register and login pages
- `/register`: split full-page layout (form + picture panel with phone illustration and slideshow), fields: photo (optional), Student/Teacher, name, email, contact number, institution, password + confirm (eye icon), agree to Terms, Refund Policy and Privacy Policy, Google sign-up
- `/login`: email + password (eye icon), Google, returns to `?next=` or `/dashboard`
- `/complete-profile`: Google sign-ups choose their role and add contact number and institution
- `/dashboard`: placeholder with "Waiting for admin approval", "approved" and "not approved" notices
- Profile photos go to imgbb through `/api/profile/avatar` (signed-in users only, JPG/PNG/WebP up to 2 MB)
- Draft Refund Policy at `/refund` (noindex), linked from the footer and the register form
- Forms use Zod + React Hook Form; all wording in `web/src/content/auth.ts`

### Phase 4, stage 3: Account menu and admin approval
- Navbar when signed in: Dashboard link with icon, photo (or initials) + first name, menu with Dashboard, Edit profile, Sign out (admin also sees Approvals)
- `/profile` Edit profile: name, photo, contact number, institution (email and role locked)
- `/admin/approvals` (admin only): Pending / Approved / Not approved tabs with counts, Approve and Reject buttons, checked again on the server
- Approving sends "Your account is approved" by Resend (`web/src/lib/email/approval-email.ts`)
- Admin dashboard shows how many accounts are waiting

## In progress
- Nothing

## Pending
- Level check quiz: write the questions, decide how answers map to a stage (1–12 or the Path to IELTS), then build it on `/level-check`

### Phase 4: Authentication
- Decide the database setup (MongoDB Atlas) and how Better Auth connects to it
- Registration, login, logout, form validation (Zod + React Hook Form), protected routes
- Roles: Student, Teacher, Admin. No public Admin sign-up. Teacher approval rules to be discussed first.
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
- Terms and Privacy are demo text. Placeholders to fill: governing law, contact email, minimum age, refund rules. A lawyer must review them before launch.
- Social links point to each platform's home page. Replace them with our own pages in `web/src/config/site.ts`.
- AI feedback is shown without a "Coming soon" tag in the features section, but it is not built yet. The roadmap IELTS card and one puzzle caption still say "Coming soon". Decide before launch.
- Nav links Skills, Games and Pricing still lead to "opens soon" pages. Outline is a real page now.
- The Outline page describes the planned course. The lessons themselves are not built yet.
- The Outline toggle always opens on Basic English. The homepage IELTS track card links to `/skills`, not to the IELTS tab of the Outline page. Decide if that should change.
- Some marketing text mentions features that are not built yet. Re-check all homepage wording before launch.
- Hero facts bar (4 IELTS skills, 2 languages, 12 learning stages) comes from our plan, not from user statistics.
- Browser extensions (for example ColorZilla) can cause a dev-only hydration warning. Handled with `suppressHydrationWarning` on `<body>`.
- In `npm run dev`, the first visit to each page can pause while Next builds it. This is dev-only. `npm run build` then `npm start` shows the real speed.
- The level check button leads to an "opens soon" page until the quiz is built. The homepage says "The level check opens soon" next to the button.
- The Register buttons (navbar and final call-to-action) still lead to an "opens soon" page until Phase 4.
- Nav links Skills and Pricing still lead to "opens soon" pages. The Games page is real, but each game's own page says "opens soon" until we build it (one game at a time).
- Refund Policy is a draft. Placeholders: refund window, payout time, contact email. Needs a lawyer before launch.
- No "forgot password" or email verification yet (not in this phase).
- Resend sends only to the owner's own email until a domain is verified. Change EMAIL_FROM after verifying.
- The approvals page is a simple admin page. It moves into the admin dashboard in Phase 5.
- No "forgot password", email verification or rate limits beyond Better Auth's defaults yet.

## Technical decisions
- One Next.js app in `web/` instead of separate frontend and backend folders; docs in `docs/`
- Package manager: npm. Run all npm and tsc commands inside `web/`, not the project root.
- Extra packages: motion (animations), d3-geo + topojson-client + world-atlas (hero globe; land data is public domain from Natural Earth), simple-icons (social brand icons; lucide-react no longer has brand logos). See `web/package.json` for exact versions.
- Swiper is not installed. We add it only if something genuinely needs a slider.
- Hero globe is drawn on a canvas, loaded only in the browser, and pauses when off-screen or when the tab is hidden
- Roadmap lines are measured from the real card positions (ResizeObserver) and drawn as SVG. Below 1024px they are replaced by simple vertical lines.
- Puzzle piece shapes are generated by code (`puzzle-geometry.ts`). 21 equal pieces fill the ring, so the wheel can turn on and on.
- Features section: scroll distance per card is the `SCROLL_PER_ITEM` constant in `features-section.tsx`
- Next.js 16 refuses to prerender `new Date()`, so the copyright year is a setting in `site.ts`
- Legal pages render through one LegalPage template and are `noindex` until reviewed
- Favicon is generated by code (`src/app/icon.tsx`, `apple-icon.tsx`, `src/lib/brand-icon.tsx`)
- Shared layout: Navbar and Footer are rendered in the root `layout.tsx`, not in each page
- Outline side list: every row has a fixed height (36px), so the line and plane positions are calculated, not measured. The current step is the last one whose top has passed 35% of the screen height.
- Everything respects reduced-motion settings
- Auth: Better Auth + MongoDB native driver. Profile photos on imgbb (key on the server only). Email through Resend.
- New students and teachers need admin approval before they can use the dashboard. Google sign-ups pick their role on a "Complete your profile" step.
- Approval emails are sent through Gmail with Nodemailer (free, about 500 a day). Resend code is kept for later, once we have our own domain.

## Installed versions (December 2026)
- Node 22.12.0, npm 11.21.0, Git 2.47.1
- next 16.5.1, react / react-dom 19.3.1, tailwindcss 4.3.3, typescript 5.9
- better-auth 1.7.30, mongodb 7.10.0, resend 6.45.0, zod 4.6.7, react-hook-form 7.93.0, @hookform/resolvers 7.0.20

## How to check the project
From the `web/` folder:

```
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```

- [x] Dashboard layout: sidebar, top bar, light/dark theme toggle (saved in a cookie)
- [x] Sidebar items for student, teacher and admin; unbuilt pages show "coming soon"
- [x] Approvals and Edit profile moved to /dashboard/approvals and /dashboard/profile (old links redirect)
- [x] Navbar: eye-catching Dashboard button for signed-in users
- [x] Dashboard sidebar folds to an icon rail (tooltips, Ctrl+B, remembered in a cookie)
- [x] Notifications open in a dropdown with unread count (approval status for now)
- [x] Toasts for login, register, profile, approvals and log out (sonner)
- [x] Confirm dialogs before Log out and Reject
- [x] AI provider chosen: Google Gemini (free tier for development), isolated in `src/lib/ai/provider.ts`
- [x] Floating AI helper "Shikhi Buddy" on every page (hidden on login/register/complete-profile): reminder bubble once per visit, streaming answers, Bangla or English, quick questions
- [x] `/api/chat`: Zod checks, 2,000-character limit, last 12 messages, 20 messages per 10 minutes per visitor
- [x] Helper knows plans, prices, stages and games from the content files; never promises a band score
- [ ] Before launch: Gemini paid tier (or Privacy Policy note), and move the rate limit to MongoDB if we run on several servers
- [x] Teacher "Typing content": upload, edit, publish and delete typing exercises (MongoDB)
- [x] 3 demo typing exercises seeded automatically (Introducing Yourself, My Hometown, My Hobbies)
- [x] Typing games: Read & Type (5-step learning cycle), Daily, Vocabulary, Speed, Sentence Completion, Write Your Own, Mixed
- [x] Server-checked speed/accuracy/XP; exercises unlock one by one at 70% accuracy
- [x] AI writing review (Gemini, JSON checked with Zod, Bangla explanations optional)
- [x] Rewards page: XP, levels, streaks, badges, daily missions, weekly challenge, weekly leaderboard

### Phase 5: Dashboards and learning content (December 22, 2026)
- [x] Student: learning path, lessons with quizzes, practice, timed mock tests, AI tutor, vocabulary reviews, progress, teacher feedback, schedule, help
- [x] Teacher: students and reports, courses, lessons, question bank, submissions, feedback, schedule
- [x] Admin: students, teachers, courses, lessons, question bank, mock exams, reviews, subscriptions, analytics, site settings, support messages
- [x] Content written for this project (nothing copied): 33 lessons, 15 practice sets, 1 full mock test, 64 words. Files in `web/src/content/learning/`
- [x] The content is added to MongoDB once, when a lesson, practice or test page first opens (`ensureLearningSetup` in `lib/db/learning.ts`). After that, edit it in the dashboard. To add more built-in items, add them to the content files and change `CONTENT_VERSION`.
- [x] Answers are marked on the server and never sent to the browser before submitting
- [x] Paid plans are checked for every lesson, practice set and test (`lib/learning/access.ts`). Site settings has an "Open access" switch that opens everything.
- [x] Listening uses the browser's own voices (no audio files). Best in Chrome or Edge with an English voice installed.
- [x] Fonts are stored in `web/src/app/fonts`, so the site builds without internet
- [x] The homepage shows only approved reviews from students and teachers (the demo reviews are gone)
- [x] Reviews: "Write a review" in the student and teacher sidebars, a card on their dashboard home, and a question after each finished lesson. Each can be closed, or stopped for good (`review_prompts`)
- [ ] A Bangla and an IELTS teacher should read all content before real students use it
- [ ] Mock test Reading passages are 480 to 650 words, shorter than in the real test. The pricing page promises 10 mock tests; there is 1 so far.
- [ ] Not built yet: level check quiz, forgot password

### Free resources (`/free-resources`)
- [x] Public page in the navbar: plain lists of books, movies, YouTube channels and websites. Every name opens its own page in a new tab
- [x] All titles, links and notes are in `web/src/content/free-resources.ts`. Check the links now and then

### Newsletter (`/newsletter`, `/dashboard/newsletter`)
- [x] The footer form opens `/newsletter`: the rules, a box to agree, then the email is saved and a welcome email goes out
- [x] Admin page: write a daily update, weekly update or offer, preview it, send a test, send it to every subscriber, see how many got it. A second page lists the subscribers
- [x] Every email has an unsubscribe link, and mail apps can show their own unsubscribe button once the site is online with https
- [x] The message box is an editor with a toolbar (Tiptap): text styles, bold, italic, underline, left, center, right, lists, links. `lib/newsletter/doc.ts` lists what an email may contain; the server refuses anything else
- [x] Sent through Gmail: at most 350 newsletter emails in 24 hours (`lib/newsletter/send.ts`), so password and approval emails still go out. What is left is sent with "Send the rest". For more subscribers, move to our own domain and Resend
- New collections: newsletter_subscribers, newsletters, newsletter_deliveries

### Game materials (`/dashboard/game-materials`)
- [x] One place for teachers and the admin to upload for all four games: typing passages, Word Guess words, Vocabulary Match words and Sentence Builder sets. Words and sentences also from an Excel or CSV file. Replaces "Typing content" and "Word Guess words"; the old links redirect
- [x] A teacher's upload or change waits until the admin approves it. The admin can approve one, approve all, or send it back with a note. The teacher gets a notification. The admin's own uploads are live at once. Uploads from before this stay live
- [x] What someone read in the bell is saved with their account (`notification_reads`), so it stays read after logging in again, on every device
- New collections: match_words, sentence_sets, notification_reads

### Word Guess (`/games/word-guess`)
- [x] Learn new words (`/games/word-guess/learn`): five words per session, each in four steps: guess from Bangla and a sentence, build from letters, write alone, learn a synonym. Wrong spellings show what to fix, and missed words come back at the end
- [x] Played as a flight: every finished session lands in the next city (`lib/games/word-guess/route.ts`) and adds a passport stamp. Airport-style letter board, right answers in a row, sounds, sunrise as the session goes on. All motion is off for people who turn animations off
- [x] 328 built-in words with Bangla, meaning and example (267 also with a synonym) in `web/src/content/word-guess-words.ts`. A Bangla teacher should read them before real students use them
- [x] Teachers add words in Game materials (4 to 8 letters)
- [x] Only for logged-in, approved accounts. XP, streak, badges, missions and the leaderboard are shared with the typing game
- New collections: guess_words, word_lessons

### Vocabulary Match (`/games/vocabulary-match`)
- [x] Five words per set in three rounds: Bangla, synonyms, sentences. Players pull a thread between partners, tap both sides, or use the keys 1 to 5
- [x] Uses the Word Guess words that have a synonym (built-in and teachers' words)
- [x] Reward: every finished set sews a patch of a nakshi kantha quilt (12 pictures in `lib/games/vocab-match/motifs.ts`). A set with no mistakes gets a gold edge
- New collection: match_sets

### Sentence Builder (`/games/sentence-builder`)
- [x] One grammar pattern and five sentences per building. Players put word bricks in order; one brick doesn't belong. Missed sentences come back at the end
- [x] 30 patterns and 150 sentences with Bangla, A1 to C1, in `web/src/content/sentences.ts`. An English and a Bangla teacher should read them before real students use them
- [x] Reward: every finished pattern adds a building to the player's town (12 buildings in `lib/games/sentence-builder/town.ts`). No mistakes earns a gold flag
- New collection: sentence_builds

Both new games: only for logged-in, approved accounts, checked on the server, and XP, streak, badges, missions and the leaderboard are shared with the other games. Shared parts are in `components/games/`.

New collections: lessons, practice_sets, mock_exams, learning_progress, practice_attempts, mock_attempts, courses, schedule_events, submissions, submission_audio, notifications, reviews, review_prompts, support_messages, site_settings.
