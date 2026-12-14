"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { validateDeckName } from "@/lib/study-rules";

// typedName is what the user typed, sent back so a failed submit keeps it.
export type CreateDeckState = { error?: string; typedName: string };

export async function createDeck(
  _prev: CreateDeckState,
  formData: FormData,
): Promise<CreateDeckState> {
  const raw = formData.get("name");
  const typedName = typeof raw === "string" ? raw : "";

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
