import "server-only";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/study-rules";

export type Deck = { id: string; name: string };
export type Card = { id: string; front: string; back: string; box: number; createdAt: string };
// What the study session needs: no box, so the client never sees or sends one.
export type StudyCard = Pick<Card, "id" | "front" | "back">;

type CardRow = { id: string; front: string; back: string; box: number; created_at: string };

// Loads a deck and its cards, oldest card first.
// Returns null for a malformed or unknown deck ID (callers show a 404).
export async function loadDeck(id: string): Promise<{ deck: Deck; cards: Card[] } | null> {
  // A malformed ID can't match any deck, so skip the query.
  if (!isUuid(id)) return null;

  const [deckResult, cardsResult] = await Promise.all([
    db().from("decks").select("id, name").eq("id", id).maybeSingle(),
    db()
      .from("cards")
      .select("id, front, back, box, created_at")
      .eq("deck_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (deckResult.error) throw new Error(`Could not load deck: ${deckResult.error.message}`);
  if (!deckResult.data) return null;
  if (cardsResult.error) throw new Error(`Could not load cards: ${cardsResult.error.message}`);

  const rows = (cardsResult.data ?? []) as CardRow[];
  return {
    deck: deckResult.data as Deck,
    cards: rows.map((row) => ({
      id: row.id,
      front: row.front,
      back: row.back,
      box: row.box,
      createdAt: row.created_at,
    })),
  };
}
