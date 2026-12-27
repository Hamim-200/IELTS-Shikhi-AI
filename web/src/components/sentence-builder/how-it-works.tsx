/** A small wall of bricks next to the title, so a visitor sees the game before logging in. */
export function HowItWorks() {
  const brick = "rounded-md bg-[#c4432a] px-4 py-2.5 text-xl font-bold text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.25),0_5px_0_#7f2514] sm:text-2xl";
  return (
    <div role="img" aria-label="Example: the bricks She, drinks and tea. make the sentence She drinks tea. The brick drink is left over." className="mx-auto w-full max-w-md rounded-2xl bg-[linear-gradient(#a9d8ff,#ffe1ea)] p-5 text-center text-navy shadow-lift">
      <div aria-hidden="true">
        <p lang="bn" className="text-xl font-bold">সে চা পান করে।</p>
        <div className="mt-3 flex justify-center gap-1.5 rounded-xl border-b-8 border-[#b9b4cc] bg-white/70 p-3">
          <span className={brick}>She</span>
          <span className={brick}>drinks</span>
          <span className="rounded-md border-2 border-dashed border-navy/50 px-4 py-2.5 text-xl font-bold text-navy/70 sm:text-2xl">3</span>
        </div>
        <div className="mt-4 flex justify-center gap-3">
          <span className={`${brick} -rotate-6`}>tea.</span>
          <span className={`${brick} rotate-3`}>drink</span>
        </div>
      </div>
    </div>
  );
}
