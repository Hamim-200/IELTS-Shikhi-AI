import type { LegalDocument } from "@/types/legal";

// DRAFT refund policy. Text in [square brackets] must be decided by the owner,
// and a lawyer must review the whole policy before launch.
export const refundPolicy: LegalDocument = {
  title: "Refund Policy",
  description: "When and how you can get your money back for a paid plan on IELTS Shikhi AI.",
  lastUpdated: "December 15, 2026",
  sections: [
    {
      id: "about",
      title: "About this policy",
      paragraphs: [
        "This policy explains when we give refunds for paid plans on IELTS Shikhi AI, and how to ask for one. It is part of our Terms of Service.",
        "Paid plans are not available yet. This policy will apply once they are.",
      ],
    },
    {
      id: "free-plan",
      title: "The free plan",
      paragraphs: ["The free plan costs nothing, so there is nothing to refund."],
    },
    {
      id: "eligible",
      title: "When you can get a refund",
      list: [
        "You ask within [7] days of your first payment for a plan, and you have not used most of the premium content in that time.",
        "You were charged twice for the same thing, or charged after you cancelled on time.",
        "A technical problem on our side stopped you from using the paid features, and we couldn't fix it within a reasonable time.",
      ],
    },
    {
      id: "not-eligible",
      title: "When we can't give a refund",
      list: [
        "More than [7] days have passed since the payment, except for the cases listed above.",
        "You forgot to cancel before your plan renewed. You can still cancel to stop the next renewal.",
        "Your exam result was not what you hoped for. We help you prepare, but we don't guarantee any band score or exam result.",
        "Your account was closed because you broke our Terms of Service.",
      ],
    },
    {
      id: "cancelling",
      title: "Cancelling a plan",
      paragraphs: [
        "You can cancel at any time from your account. Cancelling stops the next payment. You keep premium access until the end of the period you already paid for.",
      ],
    },
    {
      id: "how-to-ask",
      title: "How to ask for a refund",
      paragraphs: ["Email us at [contact email] with:"],
      list: [
        "The email address of your IELTS Shikhi AI account",
        "The date and amount of the payment",
        "A short reason for the refund",
      ],
    },
    {
      id: "how-paid",
      title: "How refunds are paid",
      paragraphs: [
        "If we approve your refund, we send it back to the payment method you used, within [10] working days of approval. Your bank or payment provider may take a few more days to show it.",
        "When a refund is approved, the premium access it paid for ends.",
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      paragraphs: [
        "We may update this policy. We will change the date at the top of this page, and tell you by email or in your account about important changes. A change never affects a refund request you sent before it.",
      ],
    },
    {
      id: "contact",
      title: "Contact",
      paragraphs: ["Questions about this policy? Email us at [contact email]."],
    },
  ],
};