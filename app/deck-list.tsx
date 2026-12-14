import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";

type Deck = { id: string; name: string };

// Reads fresh data on every request. Render inside <Suspense>.
export async function DeckList() {
  await connection();

  const { data, error } = await db()
    .from("decks")
    .select("id, name")
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load decks: ${error.message}`);

  const decks = (data ?? []) as Deck[];
  if (decks.length === 0) {
    return (
      <p className="text-zinc-600">No decks yet. Create your first deck above.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {decks.map((deck) => (
        <li key={deck.id}>
          <Link
            href={`/decks/${deck.id}`}
            className="block rounded border border-zinc-200 px-4 py-3 hover:bg-zinc-50"
          >
            {deck.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
