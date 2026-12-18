import { CompareCell } from "@/components/pricing/compare-cell";
import { compareGroups, formatTaka, plans, pricingPage } from "@/content/pricing";
import { cn } from "@/lib/utils";

// Every plan side by side, with the free plan first.
export function CompareTable() {
  const text = pricingPage.compare;

  return (
    <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-card">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="align-bottom">
            <th scope="col" className="w-[34%] px-6 pt-7 pb-5 text-left text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {text.featureColumn}
            </th>
            <th scope="col" className="px-3 pt-7 pb-5 text-center">
              <span className="block text-xs font-medium text-muted-foreground">{pricingPage.details.freeColumn}</span>
              <span className="mt-1 block font-heading text-xl font-extrabold text-foreground">৳0</span>
            </th>
            {plans.map((plan) => (
              <th
                key={plan.id}
                scope="col"
                className={cn("px-3 pt-7 pb-5 text-center", plan.featured && "rounded-t-2xl bg-primary/[0.05]")}
              >
                <span className="block text-xs font-medium text-muted-foreground">{plan.name}</span>
                <span className="mt-1 block font-heading text-xl font-extrabold text-foreground">
                  {formatTaka(plan.price)}
                  <span className="ml-1 text-xs font-medium text-muted-foreground">{pricingPage.perPeriod}</span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {compareGroups.map((group) => (
          <tbody key={group.title}>
            <tr>
              <th
                scope="colgroup"
                colSpan={2 + plans.length}
                className="px-6 pt-6 pb-2 text-left font-heading text-base font-bold text-foreground"
              >
                {group.title}
              </th>
            </tr>
            {group.rows.map((row) => (
              <tr key={row.feature} className="group/row">
                <th scope="row" className="px-6 py-3 text-left font-medium text-foreground/85">
                  <span className="block rounded-lg transition-colors">{row.feature}</span>
                </th>
                <td className="px-3 py-3 text-center">
                  <CompareCell value={row.free} />
                </td>
                {plans.map((plan) => (
                  <td key={plan.id} className={cn("px-3 py-3 text-center", plan.featured && "bg-primary/[0.05]")}>
                    <CompareCell value={row.plans[plan.id]} strong />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr>
            <td colSpan={2} />
            {plans.map((plan) => (
              <td key={plan.id} className={cn("pb-4", plan.featured && "rounded-b-2xl bg-primary/[0.05]")} />
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
