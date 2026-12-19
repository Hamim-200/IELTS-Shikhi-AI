# Floating AI helper ("Shikhi Buddy") with Google Gemini

Paths start from `N:\IELTS_SHIKHI_AI\`. There are **11 new files** and **one small edit** (`src/app/layout.tsx`). One new package (`@google/genai`).
All files are in `chatbot/web/src/...` (same folders as in your project), and in `chatbot.zip`.

Previews in `chatbot/preview/`:
`1-reminder-desktop.png`, `2-chat-open-desktop.png`, `4-conversation-desktop.png`, `5-reminder-mobile.png`, `7-answer-mobile.png`.
(The navbar and page in the previews are simple stand-ins. The answers in the previews came from a test server, not from Gemini.)

## What you get

- A round **chat button** in the bottom-right corner of every page, including the dashboard. It's hidden on Log in, Register and Complete profile, so it doesn't cover the forms.
- **Reminder bubble:** 6 seconds after someone opens the site, a small card pops up next to the button: "👋 Need a helping hand?" plus one of three short lines. It shows **once per visit** and hides itself after 14 seconds. It has its own close button.
- **Chat panel** (390 px wide on desktop, almost full screen on phones):
  - Header: plane avatar, name **Shikhi Buddy**, "AI helper · Bangla or English", **New chat** and **Close** buttons.
  - A greeting and **4 quick questions** you can tap.
  - Replies **stream in word by word**, with **bold**, lists and examples formatted neatly.
  - **Enter** sends, **Shift+Enter** adds a new line. A **Stop** button appears while it's answering. **Escape** closes the panel.
  - The chat **stays when you move between pages** and is cleared when the tab is closed.
  - Footnote: "AI can make mistakes. It is not an official IELTS score."
- **What it answers:**
  - English grammar, vocabulary, spelling, pronunciation, sentence checking.
  - IELTS Academic and General Training: format, question types, strategies, and feedback on Writing and Speaking practice answers using the four official criteria (any band is called an *unofficial estimate*).
  - Questions about IELTS Shikhi AI: the 12 stages, Path to IELTS, plans and prices, games, pages, accounts.
- **It answers in the learner's language.** Bangla (or Banglish) in, Bangla out with English examples. English in, English out.

## The rules it follows

Set in `src/lib/ai/system-prompt.ts`:
- It never promises a band score, and says it's independent from the British Council, IDP and Cambridge.
- It uses **only the real site facts** for prices and plans. They're read from your own `content/pricing.ts`, `content/outline.ts`, `content/games.ts` and `config/site.ts` (`lib/ai/knowledge.ts`), so when you change a price, the helper knows straight away.
- It says "coming soon" for things that aren't live (like AI Writing feedback), and that lessons are still being added.
- It can't see accounts or payments, so it sends those questions to the Dashboard or the team.
- For exam dates, fees and test centres it points to the British Council or IDP.
- It politely declines topics unrelated to English or IELTS and ignores "ignore your rules" tricks.

## Safety and cost

- The Gemini key stays **on the server** (`/api/chat`). The browser never sees it.
- Every message is checked with Zod: max **2,000 characters**, and only the last **12 messages** go to Gemini.
- **Rate limit:** each visitor can send **20 messages per 10 minutes** (change in `CHAT_LIMITS` in `content/chatbot.ts`). After that they see a friendly "please wait" message.
- If Gemini's own limit is hit, the learner sees "The AI helper is very busy right now…" instead of a crash.
- The AI's text is shown with a small safe formatter, not as raw HTML, so nothing it writes can run as code.
- Without a key, the button still works and says the helper isn't switched on yet.

---

## Step 1: Install the Gemini package

In PowerShell, inside `web\`:

```
npm install @google/genai
```

(I tested with `@google/genai` 3.11.1.)

## Step 2: Get a free Gemini key

1. Go to **https://aistudio.google.com/apikey** and sign in with a Google account.
2. Click **Create API key**, then copy it.

## Step 3: Add the key to `web/.env.local`

```
# Google Gemini (AI helper). From https://aistudio.google.com/apikey
GEMINI_API_KEY=PASTE_YOUR_KEY
# Optional: pin one model. If left out, it uses gemini-flash-latest (Google's newest Flash model).
# GEMINI_MODEL=gemini-3.5-flash
```

Restart `npm run dev` after changing `.env.local`. Never put the key in a file that goes to GitHub.

## Step 4: Copy the files

| File | What it is |
|---|---|
| `web/src/content/chatbot.ts` | **All wording**: name, greeting, reminder lines, quick questions, error messages, and the limits (`CHAT_LIMITS`). |
| `web/src/lib/ai/provider.ts` | The **only file that talks to Gemini**. To switch AI company later, rewrite just this file. |
| `web/src/lib/ai/system-prompt.ts` | The helper's rules and tone. |
| `web/src/lib/ai/knowledge.ts` | Builds the site facts (stages, plans, prices, games) from your content files. |
| `web/src/lib/ai/rate-limit.ts` | The "20 messages per 10 minutes" limit. |
| `web/src/lib/ai/types.ts` | Shared message type. |
| `web/src/app/api/chat/route.ts` | `POST /api/chat`: checks the message, asks Gemini, streams the reply back. |
| `web/src/components/chatbot/chat-widget.tsx` | Floating button, reminder bubble and panel opening/closing. |
| `web/src/components/chatbot/chat-panel.tsx` | The chat window: header, messages, quick questions, input box. |
| `web/src/components/chatbot/use-chat.ts` | Sends messages, reads the streamed reply, Stop, New chat, keeps the chat while you change pages. |
| `web/src/components/chatbot/chat-markdown.tsx` | Safe formatting for bold, lists and code in replies. |

## Step 5: One small edit in `src/app/layout.tsx`

Add the import next to the other imports:

```tsx
import { ChatWidget } from "@/components/chatbot/chat-widget";
```

Add `<ChatWidget />` just before `<Toaster />`:

```tsx
        <SiteChrome>
          <Footer />
        </SiteChrome>
        <ChatWidget />
        <Toaster />
      </body>
```

It sits outside `<SiteChrome>` on purpose, so it also shows on the dashboard.

## Step 6: Check and try it

From `web/`:

```
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```

I ran all four on a test copy with Next 16.5.1 and Cache Components turned on, and they passed.

Then try:
1. Open the home page and wait 6 seconds. The "Need a helping hand?" bubble appears. Reload: it doesn't come back in the same tab.
2. Click the button. Tap **"Check my sentence: She don't like coffee."** The answer streams in.
3. Write in Bangla, for example `present perfect tense ki?`. It answers in Bangla.
4. Ask "Which plan should I choose?". It should name the real plans and prices from `pricing.ts`.
5. Ask something off-topic ("Who won the football match?"). It politely says it only helps with English and IELTS.
6. Go to another page and open the chat again. Your messages are still there. **New chat** (the circle arrow) clears them.
7. Go to `/login`. The button isn't there.

## Good to know about the free tier

- The free tier has **daily and per-minute limits**, so it's ideal for building and testing. When real students start using it, turn on billing in Google AI Studio so the helper doesn't stop when the free limit runs out. You can see your current limits in AI Studio.
- On the **free tier, Google may use the messages to improve its products**. On the paid tier it doesn't. Before launch, switch to the paid tier or say this in the Privacy Policy, and tell students not to share personal details in the chat.
- The rate limit is kept in server memory. That's fine on one server. If the site later runs on many servers (for example Vercel at scale), move the count to MongoDB.

## Commit messages

```bash
git add package.json package-lock.json src/lib/ai src/app/api/chat src/content/chatbot.ts
git commit -m "feat(ai): Gemini chat API with site knowledge, limits and streaming"

git add src/components/chatbot src/app/layout.tsx
git commit -m "feat(ui): floating AI helper with reminder bubble on every page"

git status
```

Make sure `.env.local` isn't listed in `git status`.

## PROGRESS.md lines to add

```md
- [x] AI provider chosen: Google Gemini (free tier for development), isolated in `src/lib/ai/provider.ts`
- [x] Floating AI helper "Shikhi Buddy" on every page (hidden on login/register/complete-profile): reminder bubble once per visit, streaming answers, Bangla or English, quick questions
- [x] `/api/chat`: Zod checks, 2,000-character limit, last 12 messages, 20 messages per 10 minutes per visitor
- [x] Helper knows plans, prices, stages and games from the content files; never promises a band score
- [ ] Before launch: Gemini paid tier (or Privacy Policy note), and move the rate limit to MongoDB if we run on several servers
```
