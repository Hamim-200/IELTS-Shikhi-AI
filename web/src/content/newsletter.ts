// The words of the newsletter: the footer, the sign-up page and the emails.

export const newsletterCopy = {
  footer: "Get English tips, new lessons and offers by email.",
  title: "Stay updated by email",
  description: "Read what you'll get, then confirm. Your email is saved only after that.",
  rules: [
    { title: "How often", text: "You get a message from us every day or every week." },
    { title: "What's inside", text: "Daily updates, English and IELTS tips, new lessons and games. Sometimes an offer or a discount on our plans." },
    { title: "Your email", text: "We save your email address to send you these messages. We don't sell it or show it to other users." },
    { title: "Stop any time", text: "Every message has an unsubscribe link. One click and the emails stop." },
  ],
  agree: "I've read this and I want to get these emails, offers too.",
  doneTitle: "You're on the list",
  doneText: "Your next update comes to your inbox. If you can't find it, look in the spam folder and mark it as not spam.",
} as const;

/** What a newsletter can be. Subscribers see it above the subject. */
export const NEWSLETTER_KINDS = ["daily", "weekly", "offer"] as const;
export type NewsletterKind = (typeof NEWSLETTER_KINDS)[number];
export const kindLabels: Record<NewsletterKind, string> = { daily: "Daily update", weekly: "Weekly update", offer: "Offer" };
