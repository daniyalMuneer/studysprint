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

export const CARD_TEXT_MAX = 200;

export type CardErrors = { front?: string; back?: string };

export type CardResult =
  | { ok: true; front: string; back: string }
  | { ok: false; errors: CardErrors };

export function validateCard(frontInput: string, backInput: string): CardResult {
  const front = frontInput.trim();
  const back = backInput.trim();
  const errors: CardErrors = {};
  const frontError = checkCardText("Front", front);
  const backError = checkCardText("Back", back);
  if (frontError) errors.front = frontError;
  if (backError) errors.back = backError;
  if (frontError || backError) return { ok: false, errors };
  return { ok: true, front, back };
}

// Checks one already-trimmed field; returns an error message or undefined.
function checkCardText(label: "Front" | "Back", text: string): string | undefined {
  if (text === "") return `${label} is required`;
  // Count code points, like Postgres char_length, so an emoji counts as one.
  if ([...text].length > CARD_TEXT_MAX) {
    return `${label} must be ${CARD_TEXT_MAX} characters or fewer`;
  }
  return undefined;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Deck IDs are UUIDs; anything else can't match a deck.
export function isDeckId(id: string): boolean {
  return UUID_PATTERN.test(id);
}
