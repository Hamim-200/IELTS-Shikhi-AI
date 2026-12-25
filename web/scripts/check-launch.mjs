// Checks the settings before the site goes online.
// Run from the web/ folder, with the settings you will use online:  npm run check:launch
// It never prints a key or a password.

import { execFileSync } from "node:child_process";

const env = process.env;
let problems = 0;
const line = (mark, text) => console.log(`  ${mark} ${text}`);
function check(good, okText, fixText) {
  if (!good) problems++;
  line(good ? "OK " : "FIX", good ? okText : fixText);
}
const optional = (name, text) => !env[name] && line("-- ", text);
const git = (...args) => {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
};

console.log("\nLogin and website address");
const secret = env.BETTER_AUTH_SECRET ?? env.AUTH_SECRET ?? "";
check(secret.length >= 32 && new Set(secret).size >= 12, "The login secret is long enough.", "BETTER_AUTH_SECRET must be a random text of at least 32 characters. Make one with: npx auth secret");
const url = env.BETTER_AUTH_URL ?? "";
check(/^https:\/\//.test(url) && !/localhost|127\.0\.0\.1/.test(url), "The website address uses https.", "BETTER_AUTH_URL must be your real address online, starting with https://");
check((env.ADMIN_PASSWORD ?? "").length === 0 || (env.ADMIN_PASSWORD.length >= 14 && !/password|admin|12345|ielts/i.test(env.ADMIN_PASSWORD)), "The admin password isn't an easy one.", "Choose a longer admin password (14 or more characters, no common words), then run: npm run seed:admin");
check(Boolean(env.ADMIN_EMAIL), "The admin email is protected from sign-ups.", "ADMIN_EMAIL is missing, so someone else could register with the admin's email.");

console.log("\nDatabase");
const mongo = env.MONGODB_URI ?? "";
check(/^mongodb(\+srv)?:\/\/[^/@]+:[^@]+@/.test(mongo), "The database needs a password.", "MONGODB_URI has no user name and password. Never put a database without a password online.");

console.log("\nPayments, AI and email");
if (env.STRIPE_SECRET_KEY) {
  check(/^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY), "Stripe uses the live key.", "Stripe still uses a test key, so real payments won't work.");
  check(/^whsec_/.test(env.STRIPE_WEBHOOK_SECRET ?? ""), "Stripe's messages are checked.", "STRIPE_WEBHOOK_SECRET is missing, so paid plans may not open.");
} else line("-- ", "Stripe isn't set up, so nobody can pay online.");
optional("GEMINI_API_KEY", "GEMINI_API_KEY is missing, so the AI is off.");
check(Boolean(env.GMAIL_USER && env.GMAIL_APP_PASSWORD), "Emails can be sent.", "GMAIL_USER or GMAIL_APP_PASSWORD is missing, so nobody can get a new password by email.");
optional("IMGBB_API_KEY", "IMGBB_API_KEY is missing, so profile photos can't be uploaded.");

console.log("\nSecrets");
const open = Object.keys(env).filter((name) => /^NEXT_PUBLIC_.*(SECRET|PASSWORD|PRIVATE|API_KEY|URI)/.test(name));
check(!open.length, "No secret is sent to the browser.", `These settings are visible to every visitor. Rename them: ${open.join(", ")}`);
if (git("rev-parse", "--git-dir") === null) line("-- ", "Git wasn't found, so I couldn't check its history.");
else {
  const history = git("log", "--all", "--format=%h", "--", ".env", ".env.*", "../.env", "../.env.*", ":!.env.example", ":!../.env.example");
  check(history === "", "The .env file was never saved in Git.", "A .env file is in Git's history. Make new keys and passwords for everything in it.");
}

console.log(problems ? `\n${problems} thing${problems === 1 ? "" : "s"} to fix before launch.\n` : "\nAll good. The settings are ready.\n");
process.exitCode = problems ? 1 : 0;
