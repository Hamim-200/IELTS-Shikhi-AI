import { bookHref, findBook } from "@/content/free-resources";
import { getSession } from "@/lib/auth/session";
import { readBook } from "@/lib/books/pdf";

// The whole PDF, for anyone who is logged in. Others go to the login page first, and come back to the book.
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const book = findBook((await params).slug);
  if (!book) return new Response("Not found", { status: 404 });
  if (!(await getSession())) {
    const login = `/login?next=${encodeURIComponent(bookHref(book))}`;
    return new Response(null, { status: 303, headers: { Location: login, "Cache-Control": "no-store" } });
  }
  return new Response(new Uint8Array(await readBook(book)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${book.slug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
