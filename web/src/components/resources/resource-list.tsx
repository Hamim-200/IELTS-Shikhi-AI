import { ArrowUpRight } from "lucide-react";
import type { Resource, ResourceSection } from "@/content/free-resources";
import { cn } from "@/lib/utils";
import { NewTabLink } from "./new-tab-link";

type Props = { items: Resource[]; look: ResourceSection["look"] };

// A plain list of links. "names" puts the detail beside the name, in two columns on a wide screen.
// "notes" puts it on its own line.
export function ResourceList({ items, look }: Props) {
  const names = look === "names";

  return (
    <ul className={cn(names && "gap-x-10 md:grid md:grid-cols-2")}>
      {items.map((item) => (
        <li key={item.title} className="border-t border-border">
          <NewTabLink
            href={item.href}
            className="group flex items-center gap-3 py-3 outline-none focus-visible:rounded-lg focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span className={cn("min-w-0 flex-1", names && "flex flex-wrap items-baseline gap-x-2.5")}>
              <span className="font-semibold group-hover:text-primary group-hover:underline group-hover:underline-offset-4">
                {item.title}
              </span>
              {item.detail && (
                <span className={cn("text-sm text-muted-foreground", !names && "block")}>{item.detail}</span>
              )}
            </span>
            <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
          </NewTabLink>
        </li>
      ))}
    </ul>
  );
}
