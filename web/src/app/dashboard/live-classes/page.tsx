import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Heading, Page, button } from "@/components/learning/ui";
import { LiveClassList } from "@/components/live-classes/live-class-list";
import { listLiveClasses } from "@/lib/db/live-classes";
import { requireRole } from "@/lib/learning/access";
import { LIVE_CLASSES_PATH } from "@/lib/live-classes/types";

export const metadata: Metadata = { title: "Live classes", robots: { index: false, follow: false } };

export default async function LiveClassesPage() {
  const user = await requireRole(["student", "teacher", "admin"], LIVE_CLASSES_PATH);
  const classes = await listLiveClasses(user);
  return (
    <Page narrow>
      <Heading title="Live classes" text="Times are in Bangladesh time.">
        {user.role === "admin" && <Link href={`${LIVE_CLASSES_PATH}/new`} className={button}><Plus aria-hidden="true" className="size-4" />New live class</Link>}
      </Heading>
      <LiveClassList classes={classes} role={user.role} />
    </Page>
  );
}
