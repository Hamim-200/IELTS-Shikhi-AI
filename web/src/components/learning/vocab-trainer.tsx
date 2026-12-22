"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { toast } from "sonner";
import { reviewWordAction } from "@/app/dashboard/learning-actions";
import { button, buttonOutline } from "@/components/learning/ui";
import type { Word } from "@/content/learning/vocabulary";

/** Flashcards. Known words come back later, forgotten ones come back today. */
export function VocabTrainer({ words }: { words: Word[] }) {
  // The list is fixed when the round starts, so it doesn't change while the student answers.
  const [deck] = useState(words);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [known, setKnown] = useState(0);
  const word = deck[index];

  if (!word) {
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
        <p className="font-heading text-xl font-bold">{deck.length ? `You knew ${known} of ${deck.length} words` : "Nothing to review right now"}</p>
        <p className="mt-1 text-muted-foreground">{deck.length ? "Words you missed will come up again today." : "Come back tomorrow, or open a topic below."}</p>
      </div>
    );
  }

  function answer(knew: boolean) {
    void reviewWordAction(word.id, knew).then((result) => { if (!result.ok) toast.error(result.error); }).catch(() => toast.error("Couldn't save this word."));
    if (knew) setKnown((value) => value + 1);
    setOpen(false);
    setIndex((value) => value + 1);
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-card sm:p-8">
      <p className="text-sm text-muted-foreground">Word {index + 1} of {deck.length}</p>
      <div className="mt-3 flex items-center justify-center gap-3">
        <p className="font-heading text-3xl font-extrabold text-foreground">{word.word}</p>
        <button
          type="button"
          aria-label={`Hear ${word.word}`}
          className="rounded-full p-2 text-primary hover:bg-muted"
          onClick={() => { const speech = new SpeechSynthesisUtterance(word.word); speech.lang = "en-GB"; window.speechSynthesis.cancel(); window.speechSynthesis.speak(speech); }}
        >
          <Volume2 className="size-5" />
        </button>
      </div>
      <p className="text-sm italic text-muted-foreground">{word.type}</p>
      {open ? (
        <>
          <p className="mt-4 text-lg text-foreground">{word.meaning}</p>
          <p lang="bn" className="text-lg font-semibold text-primary">{word.bn}</p>
          <p className="mt-2 text-muted-foreground">{word.example}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" className={buttonOutline} onClick={() => answer(false)}>I forgot it</button>
            <button type="button" className={button} onClick={() => answer(true)}>I knew it</button>
          </div>
        </>
      ) : (
        <button type="button" className={`${button} mt-6`} onClick={() => setOpen(true)}>Show meaning</button>
      )}
    </div>
  );
}
