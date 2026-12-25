import { useState } from "react";
import { MessagesSquare } from "lucide-react-native";
import { Button, Card, Empty, Field, Screen, Tag, Text, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Ticket } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

export default function Tickets() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ tickets: Ticket[] }>("/tickets");
  return (
    <Screen title="Messages" text="Questions from students and teachers." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.tickets.length ? data.tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} reload={reload} />) : <Empty icon={MessagesSquare} text="No messages yet." />}
    </Screen>
  );
}

function TicketCard({ ticket, reload }: { ticket: Ticket; reload: () => Promise<void> }) {
  const [reply, setReply] = useState("");
  const { busy, run } = useTask();
  return (
    <Card title={ticket.subject}>
      <Tag tone={ticket.open ? "amber" : "green"} label={ticket.open ? "Needs an answer" : "Answered"} />
      <Text soft size="sm">{ticket.name} · {formatDateTime(ticket.at)}</Text>
      <Text>{ticket.message}</Text>
      {ticket.reply ? <Text soft>Your answer: {ticket.reply}</Text> : null}
      {ticket.open && (
        <>
          <Field label="Your answer" value={reply} onChangeText={setReply} multiline maxLength={2000} />
          <Button small label="Send" busy={busy} disabled={reply.trim().length < 2} onPress={() => void run(async () => { await act("replyTicket", [ticket.id, { reply: reply.trim() }]); await reload(); })} />
        </>
      )}
    </Card>
  );
}
