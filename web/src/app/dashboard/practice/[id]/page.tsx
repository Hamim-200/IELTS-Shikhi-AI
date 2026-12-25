import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { submitPracticeAction } from "@/app/dashboard/learning-actions";
import { AnswerBox } from "@/components/learning/answer-box";
import { Quiz } from "@/components/learning/questions";
import { SpeechPlayer, Transcript } from "@/components/learning/speech-player";
import { Card, DataTable, Heading, LockedNotice, Page, Prose, Tag } from "@/components/learning/ui";
import { getSet } from "@/lib/db/learning";
import { canOpenSet, getAccess, requireRole } from "@/lib/learning/access";
import { toPublicSet } from "@/lib/learning/grading";
import { skillLabels } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Practice", robots: { index: false, follow: false } };

export default async function PracticeSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/practice/${id}`);
  const full = await getSet(id);
  if (!full || (user.role === "student" && (!full.published || full.mockOnly))) notFound();
  const back = user.role === "student" ? { href: `/dashboard/practice?skill=${full.skill}`, label: `${skillLabels[full.skill]} practice` } : { href: "/dashboard/questions", label: "Question bank" };
  if (!canOpenSet(await getAccess(user), full)) return <Page narrow><Heading title={full.title} back={back} /><LockedNotice what="This practice set" /></Page>;
  const set = toPublicSet(full);
  const reading = set.skill === "reading";
  const writing = set.skill === "writing" || set.skill === "speaking";

  return (
    <Page narrow={!reading}>
      <Heading title={set.title} back={back} text={`${skillLabels[set.skill]}${set.focus ? ` · ${set.focus}` : ""} · about ${set.minutes} minutes`} />
      {set.tipBn && <p lang="bn" className="rounded-2xl bg-secondary p-4 text-secondary-foreground">{set.tipBn}</p>}
      <div className={cn("space-y-6", reading && "xl:grid xl:grid-cols-2 xl:gap-6 xl:space-y-0")}>
        {(set.text || set.table) && set.skill !== "listening" && (
          <Card title={reading ? "Passage" : "Task"} className={cn(reading && "xl:sticky xl:top-20 xl:max-h-[calc(100dvh-7rem)] xl:self-start xl:overflow-y-auto")}>
            {writing && set.instructions && <p className="mb-3 text-sm font-medium text-muted-foreground">{set.instructions}</p>}
            <div className="whitespace-pre-line leading-relaxed text-foreground">{set.text}</div>
            {set.table && <div className="mt-4"><DataTable rows={set.table} /></div>}
          </Card>
        )}
        {writing ? (
          user.role === "student" ? (
            <Card title="Answer"><AnswerBox setId={set.id} skill={set.skill as "writing" | "speaking"} minWords={set.minWords} /></Card>
          ) : (
            full.model && <Card title="Sample answer" action={<Tag>Students see this after sending</Tag>}><Prose text={full.model} /></Card>
          )
        ) : (
          <Card title="Questions">
            {set.skill === "listening" && <div className="mb-5"><SpeechPlayer script={set.text} /></div>}
            {set.instructions && <p className="mb-4 text-sm font-medium text-muted-foreground">{set.instructions}</p>}
            <Quiz questions={set.questions} submit={submitPracticeAction.bind(null, set.id)} after={set.skill === "listening" ? <Transcript script={set.text} /> : undefined} />
          </Card>
        )}
      </div>
    </Page>
  );
}
