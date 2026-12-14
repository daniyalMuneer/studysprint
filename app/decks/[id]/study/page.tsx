import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { loadDeck } from "@/lib/decks";
import { orderForStudy } from "@/lib/study-rules";
import { StudySession } from "./study-session";

export default function StudyPage({ params }: PageProps<"/decks/[id]/study">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <Suspense fallback={<p className="text-zinc-500">Loading cards…</p>}>
        <Study params={params} />
      </Suspense>
    </main>
  );
}

// Reads fresh data on every request, so "Study again" (a router refresh)
// gets the updated boxes.
async function Study({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const loaded = await loadDeck(id);
  if (!loaded) notFound();
  const { deck, cards } = loaded;

  // The order is fixed here, once, when the session starts.
  const ordered = orderForStudy(cards).map(({ id, front, back }) => ({ id, front, back }));

  return (
    <>
      <Link href={`/decks/${deck.id}`} className="text-sm text-zinc-600 hover:underline">
        ← Back to {deck.name}
      </Link>
      <h1 className="text-3xl font-semibold">Study: {deck.name}</h1>
      {ordered.length === 0 ? (
        <p className="text-zinc-600">Add a card to start studying.</p>
      ) : (
        // A new key on every server render starts a fresh session after "Study again".
        <StudySession key={crypto.randomUUID()} deckId={deck.id} cards={ordered} />
      )}
    </>
  );
}
