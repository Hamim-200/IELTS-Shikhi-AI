"use client";

import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

type Props = { tabs: { id: string; title: string }[] };

// Links to each part of the page. They stay under the navbar and show where you are.
export function SectionTabs({ tabs }: Props) {
  const active = useActiveSection(tabs.map((tab) => tab.id));

  return (
    <nav aria-label="On this page" className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-md">
      <ul className="mx-auto flex max-w-6xl overflow-x-auto px-1 sm:px-3">
        {tabs.map((tab, index) => (
          <li key={tab.id} className="shrink-0">
            <a
              href={`#${tab.id}`}
              aria-current={index === active ? "location" : undefined}
              className={cn(
                "block border-b-2 px-3 py-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                index === active
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
