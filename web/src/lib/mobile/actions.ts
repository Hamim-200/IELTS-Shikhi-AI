import "server-only";
import { approveUser, rejectUser } from "@/app/admin/approvals/actions";
import { completeProfile } from "@/app/complete-profile/actions";
import * as assistant from "@/app/dashboard/assistant-actions";
import * as learning from "@/app/dashboard/learning-actions";
import * as manage from "@/app/dashboard/manage-actions";
import { checkSentenceAction, nextBuildAction } from "@/app/games/sentence-builder/actions";
import { saveTypingRound, submitWriting } from "@/app/games/typing-speed-test/actions";
import { finishRoundAction, nextSetAction } from "@/app/games/vocabulary-match/actions";
import { nextLessonAction, spellAction } from "@/app/games/word-guess/actions";
import { redeemCode } from "@/lib/mobile/handoff";

// What the app may do: POST /api/mobile/act/<name> with { args: [...] }.
// These are the website's own server actions. Each one checks the user, the role and the input itself,
// so a rule only has to be changed in one place.

type Reply = { ok: boolean; [key: string]: unknown };
// The arguments come from outside. The actions check them, so their TypeScript types promise nothing here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Action = (...args: any[]) => Promise<Reply>;

/** Some website actions read a form. The app sends the same fields as an object. */
function toForm(fields: unknown) {
  const form = new FormData();
  if (fields && typeof fields === "object") for (const [name, value] of Object.entries(fields)) form.append(name, String(value));
  return form;
}

async function setUserStatus(id: string, status: string): Promise<Reply> {
  if (status !== "approved" && status !== "rejected") return { ok: false, error: "Unknown status." };
  const { ok, message } = await (status === "approved" ? approveUser : rejectUser)(String(id));
  return ok ? { ok, message } : { ok, error: message };
}

export const actions = new Map<string, Action>(
  Object.entries({
    redeemCode,
    completeProfile,
    checkLessonAnswer: learning.checkLessonAnswerAction,
    submitLesson: learning.submitLessonAction,
    submitPractice: learning.submitPracticeAction,
    startMock: learning.startMockAction,
    finishMock: learning.finishMockAction,
    reviewWord: learning.reviewWordAction,
    aiFeedback: learning.aiFeedbackAction,
    supportMessage: (fields: unknown) => learning.supportMessageAction(toForm(fields)),
    saveTypingRound,
    submitWriting,
    spellWord: spellAction,
    nextWordLesson: nextLessonAction,
    finishMatchRound: finishRoundAction,
    nextMatchSet: nextSetAction,
    checkSentence: checkSentenceAction,
    nextBuild: nextBuildAction,
    draftFeedback: assistant.draftFeedbackAction,
    checkHomework: assistant.checkHomeworkAction,
    planSchedule: assistant.planScheduleAction,
    saveSchedule: assistant.saveScheduleAction,
    saveFeedback: (id: string, fields: unknown) => manage.saveFeedbackAction(id, toForm(fields)),
    addEvent: (fields: unknown) => manage.addEventAction(toForm(fields)),
    deleteEvent: manage.deleteEventAction,
    setUserStatus,
    replyTicket: (id: string, fields: unknown) => manage.replyTicketAction(id, toForm(fields)),
    reviewStatus: manage.reviewStatusAction,
  } satisfies Record<string, Action>),
);
