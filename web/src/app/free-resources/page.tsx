import type { Metadata } from "next";
import { ResourceList } from "@/components/resources/resource-list";
import { SectionTabs } from "@/components/resources/section-tabs";
import { resourceSections, resourcesPage } from "@/content/free-resources";

export const metadata: Metadata = {
  title: "Free resources",
  description: resourcesPage.description,
};

// The navbar and footer come from app/layout.tsx.
export default function FreeResourcesPage() {
  return (
    <main id="main-content" className="flex-1">
      {/* Dark header, so the white navbar text stays readable at the top */}
      <header className="bg-navy pb-10 pt-28 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h1 className="text-4xl font-extrabold tracking-tight">{resourcesPage.title}</h1>
          <p className="mt-2 text-white/75 sm:text-lg">{resourcesPage.description}</p>
        </div>
      </header>

      <SectionTabs tabs={resourceSections.map(({ id, title }) => ({ id, title }))} />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {resourceSections.map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-8 pt-12">
            <h2 id={`${section.id}-title`} className="text-3xl font-extrabold tracking-tight">
              {section.title}
            </h2>
            {section.groups.map((group) => (
              <div key={group.title} className="mt-8 grid gap-2 lg:grid-cols-[13rem_1fr] lg:gap-8">
                <h3 className="text-lg font-bold lg:pt-2.5">{group.title}</h3>
                <ResourceList items={group.items} look={section.look} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
