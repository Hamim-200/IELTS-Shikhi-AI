import type { Metadata } from "next";
import { grantPlanAction, removePlanAction } from "@/app/dashboard/manage-actions";
import { ActionButton, ActionForm } from "@/components/learning/action-form";
import { Card, Heading, Page, Stats, Tag, formatDate, inputBox } from "@/components/learning/ui";
import { ACCESS_MONTHS, formatTaka, getPlan, plans } from "@/content/pricing";
import { listMembers } from "@/lib/db/classroom";
import { listActivePlans, listPayments } from "@/lib/db/payments";
import { getPeople } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Subscriptions", robots: { index: false, follow: false } };

export default async function SubscriptionsPage() {
  await requireRole(["admin"], "/dashboard/subscriptions");
  const [payments, active, students] = await Promise.all([listPayments(), listActivePlans(), listMembers("student", { approved: true })]);
  const people = await getPeople([...payments, ...active].map((item) => item.userId));
  const paid = payments.filter((item) => item.status === "paid");
  return (
    <Page>
      <Heading title="Plans and payments" />
      <Stats items={[{ label: "Active plans", value: active.length }, { label: "Paid online", value: formatTaka(paid.reduce((sum, item) => sum + item.amount, 0)), hint: "latest 200 payments" }, { label: "Completed payments", value: paid.length }, { label: "Unfinished checkouts", value: payments.length - paid.length }]} />
      <Card title="Open a plan">
        <ActionForm action={grantPlanAction} submit="Open plan">
          <p className="text-sm text-muted-foreground">Use this for cash or bank payments, or for a free trial. It isn&apos;t counted as an online payment.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-semibold">Student<select name="userId" required defaultValue="" className={`${inputBox} mt-1.5`}><option value="">Choose a student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name} ({student.email})</option>)}</select></label>
            <label className="text-sm font-semibold">Plan<select name="planId" className={`${inputBox} mt-1.5`}>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>
            <label className="text-sm font-semibold">Months<input name="months" type="number" min={1} max={24} defaultValue={ACCESS_MONTHS} required className={`${inputBox} mt-1.5`} /></label>
          </div>
        </ActionForm>
      </Card>
      <Card title="Active plans">
        {active.length === 0 ? <p className="text-muted-foreground">No active plans.</p> : <ul className="divide-y divide-border">{active.map((item) => <li key={`${item.userId}-${item.planId}`} className="flex flex-wrap items-center gap-3 py-3"><span className="flex-1"><strong>{people.get(item.userId)?.name ?? "Deleted account"}</strong><span className="block text-sm text-muted-foreground">{getPlan(item.planId).name} · until {formatDate(item.expiresAt)}</span></span><ActionButton danger action={removePlanAction.bind(null, item.userId, item.planId)} confirm={{ title: "End this plan now?", text: "The student loses access straight away. This doesn't refund any payment.", label: "End plan" }}>End plan</ActionButton></li>)}</ul>}
      </Card>
      <Card title="Online payments">
        {payments.length === 0 ? <p className="text-muted-foreground">No online payments yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-muted-foreground"><tr><th className="py-2 font-medium">Student</th><th className="py-2 font-medium">Plan</th><th className="py-2 font-medium">Amount</th><th className="py-2 font-medium">Status</th><th className="py-2 font-medium">Date</th></tr></thead><tbody className="divide-y divide-border">{payments.map((item) => <tr key={item.id}><td className="py-2">{people.get(item.userId)?.name ?? "Deleted account"}</td><td className="py-2">{getPlan(item.planId).name}</td><td className="py-2 tabular-nums">{formatTaka(item.amount)}</td><td className="py-2"><Tag tone={item.status === "paid" ? "green" : item.status === "pending" ? "amber" : "red"}>{item.status}</Tag></td><td className="py-2">{formatDate(item.createdAt)}</td></tr>)}</tbody></table></div>
        )}
      </Card>
    </Page>
  );
}
