import { GOLD, THREADS, type Motif } from "@/lib/games/vocab-match/motifs";
import { cn } from "@/lib/utils";

/** The cloth behind each patch. */
const CLOTHS = ["#7a1f4b", "#123c69", "#5b2a86", "#0d5c4a", "#8a3416"];

/** The picture of a patch in running stitch. Without colours it is only the chalk line of what comes next. */
export function MotifArt({ motif, chalk, className }: { motif: Motif; chalk?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      {motif.shapes.map((shape, i) => (
        <path
          key={i}
          d={shape.d}
          fill={shape.fill && !chalk ? THREADS[shape.thread] : "none"}
          fillOpacity={0.28}
          stroke={chalk ? "currentColor" : THREADS[shape.thread]}
          strokeWidth={chalk ? 1 : 2.4}
          strokeDasharray={chalk ? undefined : "4.5 3.2"}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/** One square of the quilt. gold: sewn without a mistake, so it has a gold edge. */
export function Patch({ motif, index, gold, className }: { motif: Motif; index: number; gold: boolean; className?: string }) {
  return (
    <span className={cn("relative grid aspect-square place-items-center rounded-lg", className)} style={{ backgroundColor: CLOTHS[index % CLOTHS.length] }}>
      <span className={cn("absolute inset-[5%] rounded-md border-dashed", gold ? "border-[3px]" : "border-2 opacity-60")} style={{ borderColor: gold ? GOLD : "#ffffff" }} />
      <MotifArt motif={motif} className="size-[72%]" />
    </span>
  );
}
