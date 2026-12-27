import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { getPlayer, LoginCard } from "@/components/typing/game-shell";
import { LevelNav } from "@/components/word-guess/level-nav";
import { WordLesson } from "@/components/word-guess/word-lesson";
import { wordGuessCopy as copy } from "@/content/word-guess";
import { currentLesson } from "@/lib/db/word-lessons";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";

export const metadata: Metadata = { title: copy.learn.title, description: copy.learn.text };

type Props = { searchParams: Promise<{ level?: string | string[] }> };

async function Learn({ searchParams }: Props) {
  const [{ user, allowed }, params] = await Promise.all([getPlayer(), searchParams]);
  const level = WORD_LEVELS.find((item) => item === params.level) ?? "A1";
  const path = `${copy.home}/learn`;
  if (!user || !allowed) return <LoginCard next={`${path}?level=${level}`} pending={Boolean(user)} text={copy.loginText} />;
  const lesson = await currentLesson(user.id, level);
  return (
    <>
      {lesson && <WordLesson key={lesson.id} first={lesson} />}
      <LevelNav path={path} level={level} />
    </>
  );
}

// The whole screen is the game: a night flight, with nothing else to look at.
export default function LearnPage({ searchParams }: Props) {
  return (
    <main id="main-content" className="flex-1 bg-navy pb-12 pt-20 text-white sm:pt-24">
      <div className="mx-auto max-w-4xl space-y-6 px-3 sm:px-6">
        <div className="flex items-center justify-between gap-4 px-1">
          <Link href={copy.back.href} className="inline-flex h-10 items-center gap-1.5 rounded-full text-sm font-semibold text-white/75 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {copy.back.label}
          </Link>
          <h1 className="text-sm font-semibold text-white/75">{copy.learn.title}</h1>
        </div>
        <Suspense fallback={<div aria-hidden="true" className="h-[34rem] animate-pulse rounded-3xl bg-white/5" />}>
          <Learn searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
