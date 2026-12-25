# IELTS Shikhi AI: the mobile app

One app for Android and iPhone. Students, teachers and the admin log in with their website account.
The app has no database and no secret keys. It talks to the website (`web/src/app/api/mobile`), and the website checks every request.

## Try it on your phone

You need the free **Expo Go** app on the phone (Play Store or App Store). The phone and the PC must use the same Wi-Fi.

**1. Start the website.** Open Command Prompt:

```cmd
cd /d "F:\NORTH SOUTH UNIVERSITY\CSE\CSE 499A\PROJECT MAIN\IELTS-Shikhi-AI\web"
npm run dev
```

**2. Start the app.** Open a second Command Prompt:

```cmd
cd /d "F:\NORTH SOUTH UNIVERSITY\CSE\CSE 499A\PROJECT MAIN\IELTS-Shikhi-AI\mobile"
npm install
npx expo start
```

`npm install` is only needed the first time.

**3. Scan the QR code** with Expo Go (Android) or the Camera app (iPhone).

If Windows asks about the firewall, allow Node.js on private networks.

| Problem | Fix |
| --- | --- |
| "The website at … doesn't answer" | The website isn't running on port 3000, or the phone is on another Wi-Fi. Open `http://YOUR-PC-IP:3000` in the phone's browser to check. `ipconfig` shows the IP next to "IPv4 Address". |
| The first login or sign-up is slow | Normal with `npm run dev`: the website prepares each part the first time it's opened. The app waits. After that it's quick. |
| Expo Go says the version doesn't match | Update Expo Go. |
| Google sign-in is missing | Google only allows it when the website has an https address. It appears by itself after the website is online. |

## When the website is online

Create `mobile\.env` with one line, then restart Expo:

```
EXPO_PUBLIC_SITE_URL=https://your-website.com
```

To make the store files, use Expo's build service: `npx eas-cli build -p android` or `-p ios`. It needs a free Expo account. Publishing needs a Google Play account, and an Apple Developer account for iPhone.

**Before you publish:** Apple and Google usually want digital plans sold inside an app to use their own payment system. The "Plans" page uses Stripe, so check their rules first.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/app` | One file for each screen |
| `src/components` | Shared parts: buttons, cards, the lesson player |
| `src/lib` | Talking to the website, sign-in, colours, sound |

The largest forms (courses, lessons, question bank, mock exams, Excel sheets, analytics, settings) open the website's own page inside the app, already signed in.

Check the code with `npm run typecheck`.
