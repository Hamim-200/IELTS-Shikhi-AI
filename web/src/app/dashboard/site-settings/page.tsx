import type { Metadata } from "next";
import { saveSettingsAction } from "@/app/dashboard/manage-actions";
import { ActionForm } from "@/components/learning/action-form";
import { Card, Heading, Page, inputBox } from "@/components/learning/ui";
import { getSettings } from "@/lib/db/platform";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Site settings", robots: { index: false, follow: false } };

export default async function SiteSettingsPage() {
  await requireRole(["admin"], "/dashboard/site-settings");
  const settings = await getSettings();
  return (
    <Page narrow>
      <Heading title="Site settings" />
      <Card>
        <ActionForm action={saveSettingsAction} submit="Save settings">
          <label className="block text-sm font-semibold">Announcement<span className="block font-normal text-muted-foreground">Shown at the top of everyone&apos;s dashboard. Leave it empty to hide it.</span><textarea name="announcement" rows={2} maxLength={300} defaultValue={settings.announcement} className={`${inputBox} mt-1.5`} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Support email<input name="supportEmail" type="email" defaultValue={settings.supportEmail} className={`${inputBox} mt-1.5`} /></label>
            <label className="text-sm font-semibold">Support phone<input name="supportPhone" maxLength={40} defaultValue={settings.supportPhone} className={`${inputBox} mt-1.5`} /></label>
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-border p-4 text-sm"><input type="checkbox" name="openAccess" defaultChecked={settings.openAccess} className="mt-1 size-4 accent-primary" /><span><strong className="block">Open access</strong><span className="text-muted-foreground">Every approved student can open all lessons, practice and mock tests without a plan. Useful for a demo.</span></span></label>
        </ActionForm>
      </Card>
    </Page>
  );
}
