import type { Metadata } from "next";
import { MessageForm } from "@/components/messages/message-form";
import { Card, Empty, Heading, Page, Tag, formatDateTime } from "@/components/learning/ui";
import { listRecipientGroups, listRecipients, listSentMessages } from "@/lib/db/messages";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Notifications", robots: { index: false, follow: false } };

export default async function NotificationsPage() {
  const user = await requireRole(["teacher", "admin"], "/dashboard/notifications");
  const admin = user.role === "admin";
  const [people, courses, sent] = await Promise.all([listRecipients(user), listRecipientGroups(user), listSentMessages(user)]);
  return (
    <Page narrow>
      <Heading title="Send a notification" text={admin ? "It appears under the bell on the dashboard of everyone you choose." : "It appears under the bell on your students' dashboards."} />
      {people.length ? (
        <Card>
          <MessageForm admin={admin} people={people} courses={courses} />
        </Card>
      ) : (
        <Empty>{admin ? "There are no approved students or teachers yet." : "You can write to students once the admin adds them to one of your courses."}</Empty>
      )}
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold">Sent</h2>
        {sent.length === 0 && <Empty>Nothing sent yet.</Empty>}
        <ul className="space-y-3">
          {sent.map((message) => (
            <li key={message._id} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 break-words font-semibold">{message.title}</p>
                <Tag tone="blue">{message.count} {message.count === 1 ? "person" : "people"}</Tag>
              </div>
              <p className="mt-1 whitespace-pre-line break-words text-sm">{message.body}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                To {message.to} · {formatDateTime(message.createdAt)}
                {message.senderId !== user.id && ` · From ${message.senderName}`}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
