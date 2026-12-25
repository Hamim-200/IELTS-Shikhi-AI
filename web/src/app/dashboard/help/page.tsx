import type { Metadata } from "next";
import { supportMessageAction } from "@/app/dashboard/learning-actions";
import { replyTicketAction } from "@/app/dashboard/manage-actions";
import { ActionForm } from "@/components/learning/action-form";
import { Card, Empty, Heading, Page, Tag, formatDateTime, inputBox } from "@/components/learning/ui";
import { requireUser } from "@/lib/auth/session";
import { getSettings, listTickets } from "@/lib/db/platform";

export const metadata: Metadata = { title: "Help & support", robots: { index: false, follow: false } };

const guides: Record<string, [string, string][]> = {
  student: [
    ["Where do I start?", "Open Learning path. If English is new to you, choose Basic English. If you're ready for the exam, choose Path to IELTS."],
    ["I can't hear the listening recordings.", "Your browser reads them aloud, so use Chrome or Edge, turn the sound up and check that Windows has an English voice (Settings, Time & language, Speech)."],
    ["Who checks my writing and speaking?", "Your course teacher. If you're not in a course, any teacher can review your work. You get a notification when it's ready."],
    ["Are the band scores official?", "No. They're estimates to help you plan."],
  ],
  teacher: [
    ["How do I get students?", "The admin creates a course, chooses you as the teacher and adds students."],
    ["Can I add my own lessons?", "Yes. Use Lessons & materials for lessons and Question bank for practice sets. Students see them when you tick Published."],
    ["Whose work can I review?", "Your own students, and students who aren't in any active course."],
  ],
  admin: [
    ["How do I open a plan without an online payment?", "Go to Subscriptions and use Open a plan."],
    ["How do I give everyone full access?", "Turn on Open access in Site settings. It ignores paid plans while it's on."],
    ["How do I make a new mock test?", "Add practice sets in Question bank, tick Only for mock tests, then combine them in Mock exams."],
  ],
};

export default async function HelpPage() {
  const user = await requireUser("/dashboard/help");
  const admin = user.role === "admin";
  const [settings, tickets] = await Promise.all([getSettings(), listTickets(admin ? undefined : user.id)]);
  return (
    <Page narrow>
      <Heading title="Help & support" />
      <Card title="Common questions">
        <div className="divide-y divide-border">
          {(guides[String(user.role)] ?? guides.student).map(([question, answer]) => <details key={question} className="py-3"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-2 text-muted-foreground">{answer}</p></details>)}
        </div>
      </Card>
      {!admin && (
        <Card title="Send us a message">
          {(settings.supportEmail || settings.supportPhone) && <p className="mb-4 text-sm text-muted-foreground">You can also reach us here: {[settings.supportEmail, settings.supportPhone].filter(Boolean).join(" · ")}</p>}
          <ActionForm action={supportMessageAction} submit="Send message" reset>
            <label className="block text-sm font-semibold">Subject<input name="subject" required minLength={3} maxLength={100} className={`${inputBox} mt-1.5`} /></label>
            <label className="block text-sm font-semibold">Message<textarea name="message" required minLength={10} maxLength={2000} rows={5} className={`${inputBox} mt-1.5`} /></label>
          </ActionForm>
        </Card>
      )}
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold">{admin ? "Messages from users" : "Your messages"}</h2>
        {tickets.length === 0 ? <Empty>No messages yet.</Empty> : (
          <ul className="space-y-3">
            {tickets.map((ticket) => (
              <li key={ticket._id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-center gap-2"><strong className="flex-1">{ticket.subject}</strong><Tag tone={ticket.open ? "amber" : "green"}>{ticket.open ? "Open" : "Answered"}</Tag></div>
                <p className="text-sm text-muted-foreground">{admin && `${ticket.name} (${ticket.role}, ${ticket.email}) · `}{formatDateTime(ticket.createdAt)}</p>
                <p className="mt-2 whitespace-pre-line">{ticket.message}</p>
                {ticket.reply && <p className="mt-3 whitespace-pre-line rounded-xl bg-secondary p-3 text-secondary-foreground"><strong>Reply:</strong> {ticket.reply}</p>}
                {admin && ticket.open && <ActionForm action={replyTicketAction.bind(null, ticket._id)} submit="Send reply" className="mt-4"><textarea name="reply" aria-label="Reply" required rows={2} maxLength={2000} className={inputBox} /></ActionForm>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
}
