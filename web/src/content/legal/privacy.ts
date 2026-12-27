import type { LegalDocument } from "@/types/legal";

// DEMO TEXT. Must be reviewed by a qualified lawyer, and must match what the
// platform really does, before launch.
export const privacy: LegalDocument = {
  title: "Privacy Policy",
  description: "How IELTS Shikhi AI collects, uses and protects your information.",
  lastUpdated: "December 27, 2026",
  sections: [
    {
      id: "introduction",
      title: "1. About this policy",
      paragraphs: [
        "This policy explains what personal information IELTS Shikhi AI (“we”, “us”) collects when you use the platform, why we collect it, and the choices you have.",
      ],
    },
    {
      id: "collect",
      title: "2. Information we collect",
      list: [
        "Account information: your name, email address, role (Student or Teacher) and a password. Passwords are stored in a protected, scrambled form, never as plain text.",
        "Learning information: the courses you join, your progress, exercise answers, mock test results, and written or spoken answers you submit.",
        "Payment information: handled by our payment provider. We receive confirmation of payment and your plan, not your full card number.",
        "Technical information: your device, browser, approximate location from your IP address, and basic activity logs, used to keep the platform working and secure.",
        "Newsletter: your email address, if you subscribe. We use it to send you daily or weekly updates and offers, until you unsubscribe with the link in any of these emails.",
      ],
    },
    {
      id: "use",
      title: "3. How we use it",
      list: [
        "to create your account and give you access to lessons and practice;",
        "to show your progress and suggest what to practice next;",
        "to give feedback on your answers, including AI-generated feedback;",
        "to let teachers review the work of students assigned to them;",
        "to process payments and manage your plan;",
        "to keep the platform safe, fix problems and improve it;",
        "to send service messages and, if you agree, news about the platform.",
      ],
    },
    {
      id: "ai",
      title: "4. AI features",
      paragraphs: [
        "When you use AI feedback, your writing, or the text of your speaking, may be sent to an AI service provider so it can produce the feedback. In the Speaking partner, your voice recordings are sent too, so the AI can hear you. Our AI provider is Google (Gemini). We send only what is needed for the feedback.",
        "Recordings from a conversation are not kept. Recordings from a speaking test are saved with your report so you can listen again. You can delete a report and its recordings at any time.",
      ],
    },
    {
      id: "sharing",
      title: "5. Who we share information with",
      paragraphs: ["We do not sell your personal information. We share it only with:"],
      list: [
        "teachers assigned to you, who can see your submissions and progress;",
        "service providers who help us run the platform, such as hosting, database, payment, email and AI providers, who may use it only to provide their service to us;",
        "authorities, when the law requires it.",
      ],
    },
    {
      id: "cookies",
      title: "6. Cookies",
      paragraphs: [
        "We use essential cookies to keep you signed in and to protect your account. If we add analytics or advertising tools in the future, we will ask for your consent where the law requires it.",
      ],
    },
    {
      id: "retention",
      title: "7. How long we keep information",
      paragraphs: [
        "We keep your information while your account is active and for as long as needed to run the platform, meet legal duties and settle disputes. You can ask us to delete your account and information, and we will do so unless the law requires us to keep something.",
      ],
    },
    {
      id: "security",
      title: "8. Keeping information safe",
      paragraphs: [
        "We use reasonable measures such as encrypted connections, protected passwords and access controls so that people can only see what their role allows. No system is perfectly secure, so we cannot promise absolute security.",
      ],
    },
    {
      id: "rights",
      title: "9. Your choices and rights",
      paragraphs: ["You can ask us to:"],
      list: [
        "show you the information we hold about you;",
        "correct information that is wrong;",
        "delete your information or your account;",
        "stop sending you news, at any time, using the link in the message or by contacting us.",
      ],
    },
    {
      id: "children",
      title: "10. Young learners",
      paragraphs: [
        "Learners under 18 should use the platform with the permission of a parent or guardian. [Minimum age to be confirmed with a lawyer.]",
      ],
    },
    {
      id: "transfers",
      title: "11. Information moving between countries",
      paragraphs: [
        "Our service providers may store or process information in other countries. We choose providers that protect information with appropriate safeguards.",
      ],
    },
    {
      id: "changes",
      title: "12. Changes to this policy",
      paragraphs: [
        "We may update this policy. When we make an important change, we will tell you on the platform or by email.",
      ],
    },
    {
      id: "contact",
      title: "13. Contact",
      paragraphs: ["[Contact email address to be added.]"],
    },
  ],
};