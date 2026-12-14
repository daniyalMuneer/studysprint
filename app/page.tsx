import { Suspense } from "react";
import { DeckList } from "./deck-list";
import { NewDeckForm } from "./new-deck-form";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <h1 className="text-3xl font-semibold">StudySprint</h1>
      <NewDeckForm />
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Your decks</h2>
        <Suspense fallback={<p className="text-zinc-500">Loading decks…</p>}>
          <DeckList />
        </Suspense>
      </section>
    </main>
  );
}
