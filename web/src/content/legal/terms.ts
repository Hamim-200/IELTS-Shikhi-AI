import type { LegalDocument } from "@/types/legal";

// DEMO TEXT. Must be reviewed by a qualified lawyer before launch.
export const terms: LegalDocument = {
  title: "Terms of Service",
  description: "The rules for using IELTS Shikhi AI.",
  lastUpdated: "December 11, 2026",
  sections: [
    {
      id: "acceptance",
      title: "1. Accepting these terms",
      paragraphs: [
        "By creating an account or using IELTS Shikhi AI (“we”, “us”, “the platform”), you agree to these Terms of Service. If you do not agree, please do not use the platform.",
      ],
    },
    {
      id: "service",
      title: "2. What the platform offers",
      paragraphs: [
        "IELTS Shikhi AI is an online learning platform. It helps people learn English from the alphabet to advanced level and practice for the IELTS exam in Listening, Reading, Writing and Speaking.",
        "The platform is under development. Some features described on our website may not be available yet, and features may change, move between plans, or be removed.",
      ],
    },
    {
      id: "accounts",
      title: "3. Accounts and roles",
      list: [
        "The platform has three types of accounts: Student, Teacher and Admin. Admin accounts are created only by us.",
        "Teacher accounts need our approval before they can be used.",
        "You must give accurate information and keep your password private.",
        "You are responsible for everything that happens under your account. One account is for one person.",
        "You must tell us quickly if you think someone else is using your account.",
      ],
    },
    {
      id: "plans",
      title: "4. Free and premium plans",
      paragraphs: [
        "The free plan includes limited lessons and practice. The premium plan unlocks more content and features. What each plan includes will be shown on the Pricing page.",
        "Payments are handled by a third-party payment provider. We do not store your full card details. Prices, billing periods and refund rules will be published before paid plans start, and we will tell you before any price change takes effect.",
      ],
    },
    {
      id: "no-guarantee",
      title: "5. No guarantee of exam results",
      paragraphs: [
        "Our lessons and practice are designed to help you prepare. Your IELTS band score depends on many things, including your effort, your starting level and the exam itself. We do not guarantee any band score or any exam result.",
      ],
    },
    {
      id: "ai-feedback",
      title: "6. AI-generated feedback",
      paragraphs: [
        "Some features may use artificial intelligence to give feedback on your writing or speaking and to estimate a band score.",
      ],
      list: [
        "AI feedback is an estimate for practice only. It can be wrong or incomplete.",
        "It is not an official IELTS score and is not given by an IELTS examiner.",
        "Please use your own judgment and, where possible, ask a teacher.",
      ],
    },
    {
      id: "ielts-independence",
      title: "7. We are independent from IELTS",
      paragraphs: [
        "IELTS is a trademark of the IELTS Partners (the British Council, IDP: IELTS Australia and Cambridge University Press & Assessment). IELTS Shikhi AI is an independent platform. It is not affiliated with, endorsed by or approved by them.",
      ],
    },
    {
      id: "acceptable-use",
      title: "8. Using the platform fairly",
      paragraphs: ["You agree not to:"],
      list: [
        "share your account or sell access to it;",
        "copy, scrape or resell our lessons, questions or other content;",
        "upload anything unlawful, harmful or that belongs to someone else;",
        "try to reach pages or data you are not allowed to see, or interfere with the platform's security;",
        "use the platform in a way that harms other learners or teachers.",
      ],
    },
    {
      id: "your-content",
      title: "9. Your content",
      paragraphs: [
        "You keep ownership of what you submit, such as written answers or recordings. You give us permission to store and process it so we can run the platform, including giving you feedback and, for students, showing it to the teacher assigned to you.",
      ],
    },
    {
      id: "our-content",
      title: "10. Our content",
      paragraphs: [
        "Lessons, questions, designs and other material on the platform belong to us or our licensors. You may use them for your own learning only. You may not copy, share or sell them without our written permission.",
      ],
    },
    {
      id: "availability",
      title: "11. Availability",
      paragraphs: [
        "We work to keep the platform running, but we cannot promise it will always be available or free of errors. We may pause or change parts of it for maintenance or improvement.",
      ],
    },
    {
      id: "termination",
      title: "12. Ending your account",
      paragraphs: [
        "You can stop using the platform at any time. We may suspend or close an account that breaks these terms or puts others at risk. We will explain why when we reasonably can.",
      ],
    },
    {
      id: "liability",
      title: "13. Limits on our responsibility",
      paragraphs: [
        "To the extent the law allows, we are not responsible for indirect or consequential losses, or for decisions you make based on practice results or AI feedback. Nothing in these terms removes rights that the law says cannot be removed.",
      ],
    },
    {
      id: "law",
      title: "14. Governing law",
      paragraphs: [
        "[Governing law and place for resolving disputes to be confirmed with a lawyer.]",
      ],
    },
    {
      id: "changes",
      title: "15. Changes to these terms",
      paragraphs: [
        "We may update these terms. When we make an important change, we will tell you on the platform or by email. Using the platform after a change means you accept the new terms.",
      ],
    },
    {
      id: "contact",
      title: "16. Contact",
      paragraphs: ["[Contact email address to be added.]"],
    },
  ],
};