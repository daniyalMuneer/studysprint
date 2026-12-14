// Study rules: pure functions with no I/O, tested in study-rules.test.ts.

export const DECK_NAME_MAX = 100;

export type DeckNameResult =
  | { ok: true; name: string }
  | { ok: false; error: string };

export function validateDeckName(input: string): DeckNameResult {
  const name = input.trim();
  if (name === "") return { ok: false, error: "Deck name is required" };
  if (name.length > DECK_NAME_MAX) {
    return { ok: false, error: `Deck name must be ${DECK_NAME_MAX} characters or fewer` };
  }
  return { ok: true, name };
}
