import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Temporary page for checking the design. We delete it before launch.
export const metadata: Metadata = {
  title: "Design System",
  robots: { index: false, follow: false },
};

const swatches = [
  { name: "Midnight Navy", className: "bg-navy", hex: "#101C3D" },
  { name: "Royal Blue", className: "bg-royal", hex: "#2449A5" },
  { name: "Primary Blue", className: "bg-primary", hex: "#3158C8" },
  { name: "Soft Blue", className: "bg-soft-blue", hex: "#7895E8" },
  { name: "Highlight", className: "bg-highlight", hex: "#F5A524" },
  { name: "Background", className: "bg-background border", hex: "#F5F7FC" },
  { name: "Surface", className: "bg-card border", hex: "#FFFFFF" },
  { name: "Muted text", className: "bg-muted-foreground", hex: "#56657A" },
];

export default function DesignSystemPage() {
  // Only for us while developing. Visitors get "page not found".
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto w-full max-w-5xl space-y-12 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">Temporary preview</p>
        <h1 className="text-3xl font-bold sm:text-4xl">
          IELTS Shikhi AI design system
        </h1>
        <p className="text-muted-foreground">
          Check colors, fonts, and components here before we build the homepage.
        </p>
      </header>

      {/* Colors */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Colors</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {swatches.map((s) => (
            <div key={s.name} className="space-y-2">
              <div className={`h-16 rounded-lg shadow-soft ${s.className}`} />
              <p className="text-sm font-medium">{s.name}</p>
              <p className="text-xs text-muted-foreground">{s.hex}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Typography</h2>
        <Card>
          <CardContent className="space-y-4">
            <h3 className="text-3xl font-bold">Learn English with confidence</h3>
            <p>
              Body text in Inter. Start from the alphabet and grow step by step
              toward IELTS preparation.
            </p>
            <h3 lang="bn" className="text-3xl font-bold">
              সহজভাবে ইংরেজি শিখুন
            </h3>
            <p lang="bn">
              বাংলা ও ইংরেজি দুই ভাষাতেই সহজ ব্যাখ্যা সহ ধাপে ধাপে ইংরেজি শেখার
              যাত্রা শুরু করুন।
            </p>
            <p>
              আজকের lesson: Greetings and Introductions — অভিবাদন ও পরিচয়।
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Buttons */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            Start learning <ArrowRight />
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      {/* Form */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Form fields</h2>
        <div className="max-w-sm space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name-bn">নাম (Name)</Label>
            <Input id="name-bn" placeholder="আপনার নাম লিখুন" />
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Cards</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="shadow-card transition-shadow hover:shadow-lift">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="size-5 text-primary" />
                Basic English
              </CardTitle>
              <CardDescription>
                From the alphabet to confident everyday conversation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Bangla and English explanations, with a gradual move toward
                English.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm">
                Learn more
              </Button>
            </CardFooter>
          </Card>

          <Card className="shadow-card transition-shadow hover:shadow-lift">
            <CardHeader>
              <CardTitle>IELTS Preparation</CardTitle>
              <CardDescription>
                Listening, Reading, Writing, and Speaking.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <span className="inline-block rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-highlight-foreground">
                Free demo
              </span>
            </CardContent>
            <CardFooter>
              <Button size="sm">Explore</Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </main>
  );
}