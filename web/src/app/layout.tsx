import type { Metadata } from "next";
import {
  Inter,
  Plus_Jakarta_Sans,
  Hind_Siliguri,
  Barlow_Condensed,
} from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Toaster } from "@/components/ui/sonner";
import { ChatWidget } from "@/components/chatbot/chat-widget";
import "./globals.css";

// Body text (English)
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Headings (English)
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

// Bangla text. Inter and Jakarta have no Bangla letters,
// so the browser falls back to this font automatically.
const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Stylish accent font for special lines (hero subtitle, footer tagline).
// Use it with the "font-accent" class.
const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
        <ChatWidget />
        <Toaster />

      </body>
    </html>
  );
}