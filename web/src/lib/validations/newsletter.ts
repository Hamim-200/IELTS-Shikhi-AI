import { z } from "zod";
import { NEWSLETTER_KINDS } from "@/content/newsletter";
import { docText, isLink, newsletterDocSchema } from "@/lib/newsletter/doc";

export const subscriberEmail = z.string().trim().toLowerCase().max(254, "This email address is too long.").pipe(z.email("Please write a full email address, like name@gmail.com."));

export const newsletterSchema = z
  .object({
    kind: z.enum(NEWSLETTER_KINDS, "Choose what kind of message it is."),
    // A line break in the subject could add its own email headers.
    subject: z.string().trim().min(3, "Write a subject.").max(120, "Use at most 120 characters for the subject.").regex(/^[^\r\n]*$/, "The subject must be one line."),
    body: newsletterDocSchema
      .refine((doc) => docText(doc).length >= 10, "Write the message.")
      .refine((doc) => JSON.stringify(doc).length <= 100_000, "The message is too long. Make it shorter."),
    buttonText: z.string().trim().max(40, "Use at most 40 characters for the button."),
    buttonUrl: z.string().trim().max(500, "The button link is too long."),
  })
  .refine((data) => Boolean(data.buttonText) === Boolean(data.buttonUrl), "A button needs both a text and a link.")
  .refine(({ buttonUrl }) => !buttonUrl || isLink(buttonUrl), "The button link must start with https://, or with / for a page of this site.");
