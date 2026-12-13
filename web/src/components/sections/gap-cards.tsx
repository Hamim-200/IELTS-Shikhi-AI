import { Plane } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { gap } from "@/content/home";

// The small-screen version of the puzzle: one card per problem, then the IELTS Shikhi AI card.
export function GapCards() {
  return (
    <div className="mt-12 lg:hidden">
      <ul className="grid gap-4 sm:grid-cols-2">
        {gap.problems.map((item, index) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <Reveal delay={index * 0.06} className="h-full">
                <article className="flex h-full gap-4 rounded-2xl border border-border bg-card p-5 shadow-card">
                  <span
                    className="grid size-12 shrink-0 place-items-center rounded-xl text-navy"
                    style={{ backgroundImage: `linear-gradient(to bottom, ${item.colors[1]}, ${item.colors[0]})` }}
                  >
                    <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-heading font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.solution}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>

      <Reveal className="mt-6" delay={0.1}>
        <div className="flex items-center gap-4 rounded-2xl bg-linear-to-br from-primary to-royal p-6 text-white shadow-lift">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/15">
            <Plane className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-xl font-extrabold">
              {gap.bridge.title} {gap.bridge.subtitle}
            </p>
            <p className="mt-1 text-sm text-white/80">{gap.bridge.text}</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}