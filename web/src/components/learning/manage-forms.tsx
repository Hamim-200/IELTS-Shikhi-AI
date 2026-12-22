import { saveCourseAction, saveLessonAction, saveMockAction, saveSetAction } from "@/app/dashboard/manage-actions";
import { ActionForm } from "@/components/learning/action-form";
import { QuestionEditor } from "@/components/learning/question-editor";
import { Card, inputBox } from "@/components/learning/ui";
import { steps } from "@/content/learning/steps";
import type { Course, Member } from "@/lib/db/classroom";
import { SKILLS, skillLabels, type Lesson, type MockExam, type PracticeSet } from "@/lib/learning/types";

// The forms teachers and the admin use to add and edit content.

const box = `${inputBox} mt-1.5 font-normal`;
const label = "block text-sm font-semibold text-foreground";

function Check({ name, checked, children }: { name: string; checked: boolean; children: React.ReactNode }) {
  return <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name={name} defaultChecked={checked} className="size-4 accent-primary" />{children}</label>;
}

export function LessonForm({ lesson }: { lesson?: Lesson }) {
  return (
    <Card>
      <ActionForm action={saveLessonAction.bind(null, lesson?.id ?? null)} submit="Save lesson" next="/dashboard/materials">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Title<input name="title" required minLength={3} maxLength={120} defaultValue={lesson?.title} className={box} /></label>
          <label className={label}>Bangla title<input name="titleBn" lang="bn" maxLength={160} defaultValue={lesson?.titleBn} className={box} /></label>
          <label className={label}>Stage or step<select name="stepId" defaultValue={lesson?.stepId} className={box}>{steps.map((step) => <option key={step.id} value={step.id}>{step.label}: {step.title}</option>)}</select></label>
          <label className={label}>Minutes<input name="minutes" type="number" min={1} max={180} required defaultValue={lesson?.minutes ?? 20} className={box} /></label>
        </div>
        <label className={label}>Lesson in English<span className="block font-normal text-muted-foreground">Start a line with ## for a heading or - for a list. Put ** around words to make them bold.</span><textarea name="body" required rows={14} maxLength={20000} defaultValue={lesson?.body} className={box} /></label>
        <label className={label}>Explanation in Bangla<textarea name="bodyBn" lang="bn" rows={8} maxLength={20000} defaultValue={lesson?.bodyBn} className={box} /></label>
        <label className={label}>Common mistakes<span className="block font-normal text-muted-foreground">One per line: wrong =&gt; right =&gt; reason in Bangla</span><textarea name="mistakes" rows={4} maxLength={4000} defaultValue={lesson?.mistakes.map((item) => `${item.wrong} => ${item.right} => ${item.whyBn}`).join("\n")} className={box} /></label>
        <label className={label}>Link to a video, PDF or slides (optional)<input name="link" type="url" maxLength={500} placeholder="https://" defaultValue={lesson?.link} className={box} /></label>
        <QuestionEditor initial={lesson?.quiz} />
        <div className="flex flex-wrap gap-6"><Check name="published" checked={lesson?.published ?? true}>Published</Check><Check name="free" checked={lesson?.free ?? false}>Free for everyone</Check></div>
      </ActionForm>
    </Card>
  );
}

export function SetForm({ set }: { set?: PracticeSet }) {
  return (
    <Card>
      <ActionForm action={saveSetAction.bind(null, set?.id ?? null)} submit="Save practice set" next="/dashboard/questions">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Skill<select name="skill" defaultValue={set?.skill ?? "reading"} className={box}>{SKILLS.map((skill) => <option key={skill} value={skill}>{skillLabels[skill]}</option>)}</select></label>
          <label className={label}>Title<input name="title" required minLength={3} maxLength={120} defaultValue={set?.title} className={box} /></label>
          <label className={label}>What it trains<input name="focus" maxLength={120} placeholder="Matching headings" defaultValue={set?.focus} className={box} /></label>
          <label className={label}>Minutes<input name="minutes" type="number" min={1} max={180} required defaultValue={set?.minutes ?? 15} className={box} /></label>
        </div>
        <label className={label}>Instructions<textarea name="instructions" rows={2} maxLength={1000} defaultValue={set?.instructions} className={box} /></label>
        <label className={label}>Passage, script or task<span className="block font-normal text-muted-foreground">For listening, write one line per speaker, for example &quot;Mina: Hello.&quot; The computer reads it aloud. Leave this empty for grammar.</span><textarea name="text" rows={12} maxLength={20000} defaultValue={set?.text} className={box} /></label>
        <label className={label}>Tip in Bangla (optional)<textarea name="tipBn" lang="bn" rows={2} maxLength={1000} defaultValue={set?.tipBn} className={box} /></label>
        <QuestionEditor initial={set?.questions} />
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
          <label className={label}>Sample answer (writing and speaking)<textarea name="model" rows={5} maxLength={10000} defaultValue={set?.model} className={box} /></label>
          <label className={label}>Minimum words<input name="minWords" type="number" min={0} max={1000} defaultValue={set?.minWords ?? 0} className={box} /></label>
        </div>
        <div className="flex flex-wrap gap-6"><Check name="published" checked={set?.published ?? true}>Published</Check><Check name="free" checked={set?.free ?? false}>Free for everyone</Check><Check name="mockOnly" checked={set?.mockOnly ?? false}>Only for mock tests</Check></div>
      </ActionForm>
    </Card>
  );
}

/** A date for a datetime-local field, in Bangladesh time. */
const localValue = (date: Date | null | undefined) => (date ? new Date(date.getTime() + 6 * 3_600_000).toISOString().slice(0, 16) : "");

export function MockForm({ mock, sets }: { mock?: MockExam; sets: PracticeSet[] }) {
  return (
    <Card>
      <ActionForm action={saveMockAction.bind(null, mock?.id ?? null)} submit="Save mock test" next="/dashboard/mock-exams">
        <label className={label}>Title<input name="title" required minLength={3} maxLength={120} defaultValue={mock?.title} className={box} /></label>
        <label className={label}>Description<textarea name="description" rows={2} maxLength={500} defaultValue={mock?.description} className={box} /></label>
        <label className={label}>Opens at (empty = now, Bangladesh time)<input type="datetime-local" name="opensAt" defaultValue={localValue(mock?.opensAt)} className={`${box} max-w-xs`} /></label>
        {SKILLS.map((skill) => {
          const list = sets.filter((set) => set.skill === skill);
          return list.length ? (
            <fieldset key={skill} className="rounded-xl border border-border p-4">
              <legend className="px-1 text-sm font-semibold">{skillLabels[skill]}</legend>
              <div className="space-y-2">{list.map((set) => <label key={set.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="setIds" value={set.id} defaultChecked={mock?.setIds.includes(set.id)} className="mt-1 size-4 accent-primary" /><span>{set.title} <span className="text-muted-foreground">({set.questions.length ? `${set.questions.length} questions, ` : ""}{set.minutes} min{set.mockOnly ? ", mock only" : ""})</span></span></label>)}</div>
            </fieldset>
          ) : null;
        })}
        <div className="flex flex-wrap gap-6"><Check name="published" checked={mock?.published ?? true}>Published</Check><Check name="free" checked={mock?.free ?? false}>Free for everyone</Check></div>
      </ActionForm>
    </Card>
  );
}

export function CourseForm({ course, teachers, students }: { course?: Course; teachers: Member[]; students: Member[] }) {
  return (
    <Card>
      <ActionForm action={saveCourseAction.bind(null, course?._id ?? null)} submit="Save course" next="/dashboard/courses">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Title<input name="title" required minLength={3} maxLength={120} defaultValue={course?.title} className={box} /></label>
          <label className={label}>Track<select name="track" defaultValue={course?.track ?? "ielts"} className={box}><option value="basic">Basic English</option><option value="ielts">Path to IELTS</option></select></label>
        </div>
        <label className={label}>Description<textarea name="description" rows={2} maxLength={500} defaultValue={course?.description} className={box} /></label>
        <label className={label}>Teacher<select name="teacherId" required defaultValue={course?.teacherId ?? ""} className={box}><option value="">Choose a teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} ({teacher.email})</option>)}</select></label>
        <fieldset className="rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-semibold">Students</legend>
          {students.length === 0 ? <p className="text-sm text-muted-foreground">No approved students yet.</p> : <div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">{students.map((student) => <label key={student.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="studentIds" value={student.id} defaultChecked={course?.studentIds.includes(student.id)} className="mt-1 size-4 accent-primary" /><span>{student.name}<span className="block text-xs text-muted-foreground">{student.email}</span></span></label>)}</div>}
        </fieldset>
        <Check name="active" checked={course?.active ?? true}>Active</Check>
      </ActionForm>
    </Card>
  );
}
