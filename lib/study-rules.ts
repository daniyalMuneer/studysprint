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

// Deck and card IDs are UUIDs; anything else can't match a row.
export function isUuid(id: string): boolean {
  return UUID_PATTERN.test(id);
}

export const MAX_BOX = 5;

// Leitner rule: a correct answer moves the card up one box, never past box 5;
// a wrong answer sends it back to box 1.
export function nextBox(box: number, correct: boolean): number {
  if (!correct) return 1;
  return Math.min(box + 1, MAX_BOX);
}

export type StudyOrderable = { box: number; createdAt: string };

// Study order: lowest box first, then oldest card first.
// createdAt is compared as a date, not as text. Returns a new array.
export function orderForStudy<T extends StudyOrderable>(cards: T[]): T[] {
  return [...cards].sort(
    (a, b) => a.box - b.box || Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );
}
