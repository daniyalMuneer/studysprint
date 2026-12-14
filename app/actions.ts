"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import {
  type CardErrors,
  isDeckId,
  validateCard,
  validateDeckName,
} from "@/lib/study-rules";

// typedName is what the user typed, sent back so a failed submit keeps it.
export type CreateDeckState = { error?: string; typedName: string };

export async function createDeck(
  _prev: CreateDeckState,
  formData: FormData,
): Promise<CreateDeckState> {
  const typedName = textField(formData, "name");

  const result = validateDeckName(typedName);
  if (!result.ok) return { error: result.error, typedName };

  const { error } = await db().from("decks").insert({ name: result.name });
  if (error) {
    console.error("createDeck failed:", error.message);
    return { error: "Could not save the deck. Please try again.", typedName };
  }

  refresh();
  return { typedName: "" };
}

// typedFront/typedBack are sent back so a failed submit keeps the input.
export type AddCardState = {
  errors?: CardErrors;
  formError?: string;
  typedFront: string;
  typedBack: string;
};

// deckId is bound on the server page with addCard.bind(null, deck.id).
// The box is never sent: the database default puts new cards in box 1.
export async function addCard(
  deckId: string,
  _prev: AddCardState,
  formData: FormData,
): Promise<AddCardState> {
  const typedFront = textField(formData, "front");
  const typedBack = textField(formData, "back");

  // Bound arguments come back from the client, so check the ID too.
  if (typeof deckId !== "string" || !isDeckId(deckId)) {
    return { formError: "This deck doesn't exist.", typedFront, typedBack };
  }

  const result = validateCard(typedFront, typedBack);
  if (!result.ok) return { errors: result.errors, typedFront, typedBack };

  const { error } = await db()
    .from("cards")
    .insert({ deck_id: deckId, front: result.front, back: result.back });
  if (error) {
    console.error("addCard failed:", error.message);
    return {
      formError: "Could not save the card. Please try again.",
      typedFront,
      typedBack,
    };
  }

  refresh();
  return { typedFront: "", typedBack: "" };
}

function textField(formData: FormData, name: string): string {
  const raw = formData.get(name);
  return typeof raw === "string" ? raw : "";
}
