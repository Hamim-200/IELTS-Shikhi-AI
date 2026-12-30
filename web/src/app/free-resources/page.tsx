import type { Metadata } from "next";
import { BookList } from "@/components/resources/resource-list";
import { freeBooks, resourcesPage } from "@/content/free-resources";

export const metadata: Metadata = {
  title: "Free resources",
  description: resourcesPage.description,
};

// The navbar and footer come from app/layout.tsx. Books are added in content/free-resources.ts.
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
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <BookList books={freeBooks} />
      </div>
    </main>
  );
}
