import { Plane } from "lucide-react";
import type { City } from "@/lib/games/word-guess/route";
import { cn } from "@/lib/utils";

/** A passport stamp of one city. */
export function Stamp({ city, className }: { city: City; className?: string }) {
  return (
    <span className={cn("@container grid aspect-square place-items-center rounded-full border-[3px] border-double border-current p-1", className)}>
      <span className="grid size-full place-content-center justify-items-center rounded-full border border-current text-center">
        <Plane aria-hidden="true" className="size-[16cqw] rotate-45" />
        <span aria-hidden="true" className="font-accent text-[30cqw] font-bold leading-none">{city.code}</span>
        <span className="text-[11.5cqw] font-semibold leading-tight">{city.name}</span>
      </span>
    </span>
  );
}
