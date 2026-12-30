// The free books on /free-resources.
//
// To add a book:
//   1. Put the PDF in   web/books/          (not in "public": from there anyone could download it without logging in)
//   2. Put the cover in web/public/books/   (.jpg, .png or .webp, standing up, about 900 x 1270)
//   3. Copy one block below, change the words, and write the two file names.

export type FreeBook = {
  /** The end of the book's address: /free-resources/<slug>. Small English letters, numbers and dashes. */
  slug: string;
  title: string;
  /** Set it when the title is in Bangla, so screen readers say it right. */
  titleLang?: "bn";
  description: string;
  /** File name in web/books/ */
  pdf: string;
  /** File name in web/public/books/ */
  cover: string;
};

export const resourcesPage = {
  title: "Free resources",
  description: "Books for learning English on your own. Read them here, or log in to download the PDF.",
};

export const freeBooks: FreeBook[] = [
  {
    slug: "basic-to-advanced-english",
    title: "Basic to Advanced English",
    description: "English from the alphabet to advanced grammar, explained in simple Bangla. 80 lessons, with a test and answers for every level.",
    pdf: "basic-to-advanced-english.pdf",
    cover: "basic-to-advanced-english.jpg",
  },
  {
    slug: "english-learning-journey",
    title: "Your English Learning Journey",
    description: "A beginner's handbook in English with Bangla support: first words, everyday conversation, and a first look at IELTS and studying abroad.",
    pdf: "english-learning-journey.pdf",
    cover: "english-learning-journey.jpg",
  },
];

export const findBook = (slug: string) => freeBooks.find((book) => book.slug === slug);
export const bookHref = (book: FreeBook) => `/free-resources/${book.slug}`;
