import type { Metadata } from "next";
import { BookStage } from "@/components/resources/resource-list";
import { freeBooks, resourcesPage } from "@/content/free-resources";

export const metadata: Metadata = {
  title: "Free resources",
  description: resourcesPage.description,
};

// The navbar and footer come from app/layout.tsx. Books are added in content/free-resources.ts.
export default function FreeResourcesPage() {
  const intro = (
    <>
      <h1 className="text-2xl font-bold">{resourcesPage.title}</h1>
      <p className="mt-1 text-white/75">{resourcesPage.description}</p>
    </>
  );
  return (
    <main id="main-content" className="flex-1">
      {freeBooks.map((book, index) => (
        <BookStage key={book.slug} book={book} intro={index === 0 ? intro : undefined} flip={index % 2 === 1} />
      ))}
    </main>
  );
}
