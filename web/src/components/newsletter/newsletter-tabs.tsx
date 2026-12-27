import Link from "next/link";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard/newsletter", label: "Write and send" },
  { href: "/dashboard/newsletter/subscribers", label: "Subscribers" },
];

export function NewsletterTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Newsletter" className="flex flex-wrap gap-1.5">
      {tabs.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined} className={cn("inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50", href === current ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-secondary")}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
