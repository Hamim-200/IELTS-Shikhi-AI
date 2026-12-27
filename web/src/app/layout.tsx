import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Toaster } from "@/components/ui/sonner";
import { ChatWidget } from "@/components/chatbot/chat-widget";
import { WordWidget } from "@/components/word-of-day/word-widget";
import "./globals.css";

// The fonts are stored in app/fonts, so the site also builds and runs without internet.
// They are open source (SIL Open Font License, see app/fonts/LICENSES.txt).

// Body text (English)
const inter = localFont({ src: "./fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });

// Headings (English)
const jakarta = localFont({ src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap" });

// Bangla text. Inter and Jakarta have no Bangla letters,
// so the browser falls back to this font automatically.
const hind = localFont({
  src: [
    { path: "./fonts/hind-siliguri-bengali-400-normal.woff2", weight: "400" },
    { path: "./fonts/hind-siliguri-bengali-500-normal.woff2", weight: "500" },
    { path: "./fonts/hind-siliguri-bengali-600-normal.woff2", weight: "600" },
    { path: "./fonts/hind-siliguri-bengali-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-hind",
  display: "swap",
  adjustFontFallback: false,
});

// Stylish accent font for special lines (hero subtitle, footer tagline).
// Use it with the "font-accent" class.
const barlow = localFont({
  src: [
    { path: "./fonts/barlow-condensed-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/barlow-condensed-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/barlow-condensed-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IELTS Shikhi AI",
    template: "%s | IELTS Shikhi AI",
  },
  description:
    "Learn English from the alphabet to advanced level and prepare for the IELTS exam, with explanations in Bangla and English.",
};

// The navbar and footer live here, so they stay on screen while you move between pages.
// Only the page in the middle ({children}) changes. Pages must NOT add their own Navbar or Footer.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} ${hind.variable} ${barlow.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SiteChrome>
          <Navbar />
        </SiteChrome>
        {children}
        <SiteChrome>
          <Footer />
        </SiteChrome>
        <WordWidget />
        <ChatWidget />
        <Toaster />

      </body>
    </html>
  );
}