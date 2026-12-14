"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import {
  type CardErrors,
  isUuid,
  nextBox,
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
  if (typeof deckId !== "string" || !isUuid(deckId)) {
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

export type AnswerResult = { ok: true; box: number } | { ok: false; error: string };

const ANSWER_FAILED = "Could not save your answer. Please try again.";

// The client sends only the card ID and whether the answer was correct,
// never a box: the new box comes from the current box and the Leitner rule.
// No refresh() here, so the study session's order stays fixed.
export async function answerCard(cardId: string, correct: boolean): Promise<AnswerResult> {
  if (typeof cardId !== "string" || !isUuid(cardId) || typeof correct !== "boolean") {
    return { ok: false, error: ANSWER_FAILED };
  }

  const read = await db().from("cards").select("box").eq("id", cardId).maybeSingle();
  if (read.error || !read.data) {
    console.error("answerCard read failed:", read.error?.message ?? "card not found");
    return { ok: false, error: ANSWER_FAILED };
  }

  const box = nextBox((read.data as { box: number }).box, correct);
  const write = await db().from("cards").update({ box }).eq("id", cardId);
  if (write.error) {
    console.error("answerCard write failed:", write.error.message);
    return { ok: false, error: ANSWER_FAILED };
  }

  return { ok: true, box };
}

function textField(formData: FormData, name: string): string {
  const raw = formData.get(name);
  return typeof raw === "string" ? raw : "";
}
