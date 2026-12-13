import { PathDiagram } from "@/components/sections/path-diagram";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { choosePath } from "@/content/home";

// Soft glows and a faint dot grid, so the dark section is not a flat color.
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(49,88,200,0.28),transparent)]" />
      <div className="absolute -left-40 top-1/3 size-[34rem] rounded-full bg-teal-500/10 blur-3xl" />
      <div className="absolute -right-40 top-1/2 size-[34rem] rounded-full bg-blue-500/15 blur-3xl" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(70%_60%_at_50%_35%,black,transparent)]" />
    </div>
  );
}

export function ChoosePath() {
  return (
    <Section
      id="choose-path"
      labelledBy="choose-path-heading"
      tone="dark"
      className="relative isolate overflow-hidden"
    >
      <Backdrop />
      <SectionHeading
        id="choose-path-heading"
        tone="dark"
        gradient
        featured
        eyebrow={choosePath.eyebrow}
        title={choosePath.title}
        description={choosePath.description}
      />
      <PathDiagram />
    </Section>
  );
}