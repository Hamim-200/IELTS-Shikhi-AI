import { aiFeedbackAction } from "@/app/dashboard/learning-actions";
import { ActionButton } from "@/components/learning/action-form";
import { Card, Tag, formatDateTime } from "@/components/learning/ui";
import type { Submission } from "@/lib/db/classroom";

/** The task, the student's answer and the AI's comments. */
export function SubmissionView({ item }: { item: Submission }) {
  const ai = item.aiReview;
  return (
    <>
      <Card title="Task"><p className="whitespace-pre-line leading-relaxed">{item.task}</p></Card>
      <Card title="Answer" action={<Tag>{item.words} words · {formatDateTime(item.createdAt)}</Tag>}>
        {item.hasAudio && <audio controls preload="none" src={`/api/submissions/${item._id}/audio`} className="mb-4 w-full" />}
        {item.text ? <p className="whitespace-pre-line leading-relaxed">{item.text}</p> : <p className="text-muted-foreground">Recording only.</p>}
      </Card>
      {ai ? (
        <Card title="AI feedback" action={<Tag tone="amber">Can be wrong, not a score</Tag>}>
          <div className="space-y-4 text-sm leading-relaxed">
            <p>{ai.summary}</p>
            <p lang="bn">{ai.summaryBn}</p>
            {ai.strengths.length > 0 && <div><h3 className="font-bold">What works</h3><ul className="list-disc pl-5">{ai.strengths.map((text) => <li key={text}>{text}</li>)}</ul></div>}
            {ai.improvements.length > 0 && <div><h3 className="font-bold">Work on</h3><ul className="list-disc pl-5">{ai.improvements.map((text) => <li key={text}>{text}</li>)}</ul></div>}
            {ai.mistakes.length > 0 && <div><h3 className="font-bold">Corrections</h3><ul className="space-y-2">{ai.mistakes.map((row, i) => <li key={i}><s className="text-destructive">{row.original}</s> → <strong className="text-success">{row.correction}</strong><span lang="bn" className="block text-muted-foreground">{row.explanationBn}</span></li>)}</ul></div>}
          </div>
        </Card>
      ) : (
        item.words >= 20 && <ActionButton action={aiFeedbackAction.bind(null, item._id)}>Get AI feedback (needs internet)</ActionButton>
      )}
    </>
  );
}

export function TeacherFeedback({ item }: { item: Submission }) {
  if (!item.feedback) return null;
  const { scores, comment, teacherName, at } = item.feedback;
  return (
    <Card title={`Feedback from ${teacherName}`} action={<Tag>{formatDateTime(at)}</Tag>}>
      {scores.length > 0 && <dl className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{scores.map((row) => <div key={row.label} className="rounded-xl bg-secondary p-3 text-secondary-foreground"><dt className="text-xs">{row.label}</dt><dd className="font-heading text-xl font-extrabold">{row.score}</dd></div>)}</dl>}
      <p className="whitespace-pre-line leading-relaxed">{comment}</p>
      {scores.length > 0 && <p className="mt-3 text-xs text-muted-foreground">These are your teacher&apos;s practice estimates, not official IELTS scores.</p>}
    </Card>
  );
}
