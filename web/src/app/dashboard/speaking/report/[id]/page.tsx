import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Bar, Card, Heading, Page, Tag, button, formatDateTime } from "@/components/learning/ui";
import { FixList, HearButton, SoundList } from "@/components/speaking/fixes";
import { DeleteReport, StartButton } from "@/components/speaking/start-button";
import { getTest, testQuestions } from "@/content/learning/speaking";
import { getSession, type SpeakingSession } from "@/lib/db/speaking";
import { requireRole } from "@/lib/learning/access";
import { criterionLabels } from "@/lib/speaking/types";

export const metadata: Metadata = { title: "Speaking report", robots: { index: false, follow: false } };

const wrong = "text-destructive";
const right = "text-success";

export default async function SpeakingReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/speaking/report/${id}`);
  const session = await getSession(id, user.id);
  if (!session) notFound();
  if (!session.finishedAt) redirect(`/dashboard/speaking/${session.kind}/${id}`);
  return (
    <Page narrow>
      <Heading title={session.title} text={formatDateTime(session.createdAt)} back={{ href: "/dashboard/speaking", label: "Speaking partner" }}>
        <DeleteReport id={id} />
        <StartButton kind={session.kind} id={session.topicId} className={button}>{session.kind === "test" ? "Take it again" : "Talk again"}<ArrowRight aria-hidden="true" className="size-4" /></StartButton>
      </Heading>
      {session.kind === "test" ? <TestReport session={session} /> : <TalkReport session={session} />}
    </Page>
  );
}

function TalkReport({ session }: { session: SpeakingSession }) {
  const { turns } = session;
  const correct = turns.filter((turn) => !turn.better && !turn.fixes.length).length;
  const fixes = turns.flatMap((turn) => turn.fixes);
  const sounds = turns.flatMap((turn) => turn.sounds);
  const better = turns.filter((turn) => turn.better);
  return (
    <>
      <Card title={`${correct} of ${turns.length} answers were already correct English`}>
        <Bar value={Math.round((correct / turns.length) * 100)} label="Correct answers" />
        <p className="mt-4 text-muted-foreground">{fixes.length ? "Say each corrected sentence aloud twice. Then talk about the same topic again and try to use them." : "No grammar mistakes to fix this time. Try a harder topic, or give longer answers."}</p>
      </Card>
      {fixes.length > 0 && <Card title="Your mistakes, and what to say"><FixList fixes={fixes} bad={wrong} good={right} /></Card>}
      {better.length > 0 && (
        <Card title="Sentences to keep">
          <ul className="space-y-5">
            {better.map((turn, i) => <li key={i}><p className="text-sm text-muted-foreground">You said: {turn.heard}</p><p lang="en" className="mt-1 flex flex-wrap items-center gap-2 text-lg font-semibold">{turn.better}<HearButton text={turn.better} /></p></li>)}
          </ul>
        </Card>
      )}
      {sounds.length > 0 && <Card title="Say these more clearly"><SoundList sounds={sounds} /></Card>}
    </>
  );
}

function TestReport({ session }: { session: SpeakingSession }) {
  const report = session.report!;
  const test = getTest(session.topicId);
  const said = new Map(report.transcripts.map((item) => [item.id, item.text]));
  return (
    <>
      <section className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-lift sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_90%_0%,rgba(49,88,200,0.6),transparent_70%)]" />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {report.overall !== null && (
            <div className="relative grid size-36 shrink-0 place-items-center">
              <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="#f5a524" strokeWidth="10" strokeLinecap="round" pathLength={9} strokeDasharray={`${report.overall} 9`} />
              </svg>
              <p className="text-center"><span className="block font-heading text-4xl font-extrabold tabular-nums">{report.overall.toFixed(1)}</span><span className="text-xs text-white/75">estimated band</span></p>
            </div>
          )}
          <div>
            <h2 className="font-heading text-2xl font-extrabold">{report.overall === null ? "Too little English to score fairly" : "How you did"}</h2>
            <p className="mt-2 text-white/90">{report.summary}</p>
            <p lang="bn" className="mt-2 text-white/90">{report.summaryBn}</p>
          </div>
        </div>
        <p className="mt-5 text-sm text-white/70">{report.overall === null ? "Answer more questions, with longer answers in English, and you'll get scores." : "An AI practice estimate, not an official IELTS score. Pronunciation is the least certain of the four."}</p>
      </section>

      {report.scores.length > 0 && (
        <Card title="The four scores">
          <ul className="space-y-6">
            {report.scores.map((item) => (
              <li key={item.criterion}>
                <p className="mb-2 flex items-baseline justify-between gap-3 font-semibold"><span>{criterionLabels[item.criterion]}</span><span className="font-heading text-xl tabular-nums">{item.band}</span></p>
                <Bar value={(item.band / 9) * 100} label={`${criterionLabels[item.criterion]}: ${item.band} of 9`} />
                <p className="mt-2 text-sm">{item.why}</p>
                <p lang="bn" className="text-sm text-muted-foreground">{item.whyBn}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {report.good.length > 0 && <Card title="What you did well"><ul className="space-y-3">{report.good.map((item, i) => <li key={i}><p lang="en" className="font-semibold text-success">“{item.quote}”</p><p className="text-sm text-muted-foreground">{item.why}</p></li>)}</ul></Card>}
      {report.fixes.length > 0 && <Card title="Your mistakes, and what to say"><FixList fixes={report.fixes} bad={wrong} good={right} /></Card>}
      {report.sounds.length > 0 && <Card title="Say these more clearly"><SoundList sounds={report.sounds} /></Card>}
      {report.next.length > 0 && <Card title="Practise this next"><ol className="list-decimal space-y-3 pl-5">{report.next.map((item, i) => <li key={i}>{item.en}<span lang="bn" className="block text-sm text-muted-foreground">{item.bn}</span></li>)}</ol></Card>}
      {test && (
        <Card title="Your answers">
          <ul className="space-y-6">
            {testQuestions(test).map((item) => (
              <li key={item.id}>
                <p className="flex flex-wrap items-center gap-2 font-semibold"><Tag>Part {item.part}</Tag>{item.part === 2 ? test.card.task : item.text}</p>
                {session.answered.includes(item.id) ? (
                  <>
                    <audio controls preload="none" src={`/api/speaking/audio/${session._id}?question=${item.id}`} aria-label={`Your answer: ${item.text}`} className="mt-2 h-10 w-full" />
                    <p className="mt-2 leading-relaxed">{said.get(item.id) || <span className="text-muted-foreground">No clear speech in this recording.</span>}</p>
                  </>
                ) : <p className="mt-1 text-sm text-muted-foreground">Not answered</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
