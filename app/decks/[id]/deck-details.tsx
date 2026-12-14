import Link from "next/link";
import { notFound } from "next/navigation";
import { addCard } from "@/app/actions";
import { type Card, loadDeck } from "@/lib/decks";
import { NewCardForm } from "./new-card-form";

// Reads fresh data on every request. Render inside <Suspense>.
export async function DeckDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const loaded = await loadDeck(id);
  if (!loaded) notFound();
  const { deck, cards } = loaded;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{deck.name}</h1>
        <StudyButton deckId={deck.id} hasCards={cards.length > 0} />
      </div>
      <NewCardForm action={addCard.bind(null, deck.id)} />
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Cards</h2>
        <CardList cards={cards} />
      </section>
    </>
  );
}

function StudyButton({ deckId, hasCards }: { deckId: string; hasCards: boolean }) {
  if (!hasCards) {
    return (
      <button
        type="button"
        disabled
        className="rounded bg-zinc-300 px-4 py-2 text-zinc-600"
      >
        Add a card to start studying
      </button>
    );
  }

  return (
    <Link
      href={`/decks/${deckId}/study`}
      className="rounded bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-700"
    >
      Study
    </Link>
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
