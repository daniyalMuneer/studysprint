import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { addCard } from "@/app/actions";
import { isDeckId } from "@/lib/study-rules";
import { NewCardForm } from "./new-card-form";

type Card = { id: string; front: string; back: string; box: number };

// Reads fresh data on every request. Render inside <Suspense>.
export async function DeckDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // A malformed ID can't match any deck, so skip the query.
  if (!isDeckId(id)) notFound();

  const [deckResult, cardsResult] = await Promise.all([
    db().from("decks").select("id, name").eq("id", id).maybeSingle(),
    db()
      .from("cards")
      .select("id, front, back, box")
      .eq("deck_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (deckResult.error) throw new Error(`Could not load deck: ${deckResult.error.message}`);
  if (!deckResult.data) notFound();
  if (cardsResult.error) throw new Error(`Could not load cards: ${cardsResult.error.message}`);

  const deck = deckResult.data as { id: string; name: string };
  const cards = (cardsResult.data ?? []) as Card[];

  return (
    <>
      <h1 className="text-3xl font-semibold">{deck.name}</h1>
      <NewCardForm action={addCard.bind(null, deck.id)} />
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Cards</h2>
        <CardList cards={cards} />
      </section>
    </>
  );
}

function CardList({ cards }: { cards: Card[] }) {
  if (cards.length === 0) {
    return <p className="text-zinc-600">No cards yet. Add your first card above.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {cards.map((card) => (
        <li
          key={card.id}
          className="grid grid-cols-[1fr_1fr_auto] gap-4 rounded border border-zinc-200 px-4 py-3"
        >
          <p className="break-words">{card.front}</p>
          <p className="break-words text-zinc-700">{card.back}</p>
          <span className="text-sm text-zinc-500">Box {card.box}</span>
        </li>
      ))}
    </ul>
  );
}
