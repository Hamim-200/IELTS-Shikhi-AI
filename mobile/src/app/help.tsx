import { useState } from "react";
import { Linking, View } from "react-native";
import { Mail, Phone } from "lucide-react-native";
import { Button, Card, Field, Row, Screen, Tag, Text, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { tell } from "@/lib/dialogs";
import { formatDate } from "@/lib/format";
import type { Ticket } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

type Data = { tickets: Ticket[]; email: string; phone: string };

export default function Help() {
  const { data, error, reload, refresh, refreshing } = useLoad<Data>("/help");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const { busy, run } = useTask();
  return (
    <Screen back title="Help & support" refresh={{ refreshing, refresh }}>
      <Card title="Send us a message">
        <Field label="Subject" value={subject} onChangeText={setSubject} maxLength={100} />
        <Field tall label="Message" value={message} onChangeText={setMessage} maxLength={2000} />
        <Button label="Send" busy={busy} disabled={subject.trim().length < 3 || message.trim().length < 10} onPress={() => void run(async () => { await act("supportMessage", [{ subject: subject.trim(), message: message.trim() }]); setSubject(""); setMessage(""); tell("Message sent", "The answer appears here."); await reload(); })} />
      </Card>
      {!data ? <Waiting error={error} retry={reload} /> : (
        <>
          {(data.email || data.phone) && (
            <Card>
              {data.email ? <Row last={!data.phone} icon={Mail} title={data.email} onPress={() => void Linking.openURL(`mailto:${data.email}`)} /> : null}
              {data.phone ? <Row last icon={Phone} title={data.phone} onPress={() => void Linking.openURL(`tel:${data.phone.replace(/[^+\d]/g, "")}`)} /> : null}
            </Card>
          )}
          {data.tickets.map((ticket) => (
            <Card key={ticket.id} title={ticket.subject}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag tone={ticket.open ? "amber" : "green"} label={ticket.open ? "Waiting" : "Answered"} /><Text soft size="sm">{formatDate(ticket.at)}</Text></View>
              <Text>{ticket.message}</Text>
              {ticket.reply ? <><Text kind="bold" size="sm">Our answer</Text><Text>{ticket.reply}</Text></> : null}
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}
