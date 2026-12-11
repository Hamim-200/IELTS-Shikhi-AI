// Shape of a legal document (Terms of Service, Privacy Policy).
export type LegalSection = {
  id: string;
  title: string;
  /** Normal paragraphs, shown first. */
  paragraphs?: string[];
  /** Bullet points, shown after the paragraphs. */
  list?: string[];
};

export type LegalDocument = {
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
};