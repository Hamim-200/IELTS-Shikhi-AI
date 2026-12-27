import Link from "next/link";
import { MATERIAL_GAMES, materialHref, materialInfo, MATERIALS_HOME, type MaterialGame } from "@/lib/games/materials";
import { cn } from "@/lib/utils";

const tab = "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Overview and the four games. */
export function GameTabs({ current, waiting }: { current?: MaterialGame; waiting: Partial<Record<MaterialGame, number>> }) {
  const tabs = [{ href: MATERIALS_HOME, label: "All games", active: !current, count: 0 }, ...MATERIAL_GAMES.map((game) => ({ href: materialHref(game), label: materialInfo[game].title, active: game === current, count: waiting[game] ?? 0 }))];
  return (
    <nav aria-label="Games" className="flex flex-wrap gap-1.5">
      {tabs.map(({ href, label, active, count }) => (
        <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn(tab, active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-secondary")}>
          {label}
          {count > 0 && <span className="rounded-full bg-highlight px-1.5 text-xs font-bold text-navy">{count}<span className="sr-only"> waiting</span></span>}
        </Link>
      ))}
    </nav>
  );
}
