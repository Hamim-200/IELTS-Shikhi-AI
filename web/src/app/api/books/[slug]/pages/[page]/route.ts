import { findBook } from "@/content/free-resources";
import { bookPage } from "@/lib/books/pdf";

// One page of a free book as a picture. Open to everyone.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; page: string }> }) {
  const { slug, page } = await params;
  const book = findBook(slug);
  const picture = book && (await bookPage(book, Number(page)));
  if (!picture) return new Response("Not found", { status: 404 });
  return new Response(picture, { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
