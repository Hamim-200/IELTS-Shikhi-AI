import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { FriendTalk } from "@/components/speaking/friend-talk";
import { getTopic } from "@/content/learning/speaking";
import { getSession } from "@/lib/db/speaking";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Talk to Buddy", robots: { index: false, follow: false } };

export default async function FriendPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole(["student", "teacher", "admin"], `/dashboard/speaking/friend/${id}`);
  const session = await getSession(id, user.id);
  const topic = session?.kind === "friend" ? getTopic(session.topicId) : undefined;
  if (!session || !topic) notFound();
  if (session.finishedAt) redirect(`/dashboard/speaking/report/${id}`);
  return (
    <div className="mx-auto max-w-4xl">
      <FriendTalk key={id} sessionId={id} title={topic.title} titleBn={topic.titleBn} opening={topic.opening} first={session.turns} firstExplain={session.explain} />
    </div>
  );
}
