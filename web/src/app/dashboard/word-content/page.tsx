import type { Metadata } from "next";
import Link from "next/link";
import { Play, Plus } from "lucide-react";
import { deleteWordAction } from "@/app/dashboard/word-content/actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Heading, Page, Tag, button, buttonOutline, formatDate } from "@/components/learning/ui";
import { builtInWords } from "@/content/word-guess-words";
import { listUploadedWords } from "@/lib/db/guess-words";
import { requireRole } from "@/lib/learning/access";

export const metadata: Metadata = { title: "Word Guess words", robots: { index: false, follow: false } };

export default async function WordContentPage() {
  const user = await requireRole(["teacher", "admin"], "/dashboard/word-content");
  const admin = user.role === "admin";
  const words = await listUploadedWords(user);
  return (
    <Page>
      <Heading title="Word Guess words" text={`Students learn these words in the Word Guess game, together with the ${builtInWords.length} built-in words.${admin ? " You see every teacher's words." : ""}`}>
        <Link href="/games/word-guess" className={buttonOutline}><Play aria-hidden="true" className="size-4" />Open the game</Link>
        <Link href="/dashboard/word-content/new" className={button}><Plus aria-hidden="true" className="size-4" />Add words</Link>
      </Heading>
      {words.length === 0 && <Empty>{admin ? "Teachers haven't added any words yet." : "You haven't added any words yet."}</Empty>}
      <ul className="space-y-3">
        {words.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="min-w-52 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-semibold">{item.word}<Tag tone="blue">{item.level}</Tag><span lang="bn" className="font-normal">{item.meaningBn}</span></p>
              {(item.meaning || item.example || item.synonym) && <p className="mt-0.5 break-words text-sm text-muted-foreground">{[item.meaning, item.example, item.synonym && `Synonym: ${item.synonym}`].filter(Boolean).join(" · ")}</p>}
              <p className="mt-0.5 text-xs text-muted-foreground">{admin && `By ${item.createdBy.name} · `}{formatDate(item.createdAt)}</p>
            </div>
            <Link href={`/dashboard/word-content/${item.id}/edit`} className={`${buttonOutline} h-9`}>Edit</Link>
            <ActionButton danger action={deleteWordAction.bind(null, item.id)} confirm={{ title: "Delete this word?", text: `Students won't get "${item.word}" any more. Their XP stays.`, label: "Delete" }}>Delete</ActionButton>
          </li>
        ))}
      </ul>
    </Page>
  );
}
