"use client";

import { useActionState } from "react";
import { createDeck, type CreateDeckState } from "./actions";

const initialState: CreateDeckState = { typedName: "" };

export function NewDeckForm() {
  const [state, formAction, pending] = useActionState(createDeck, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <label htmlFor="deck-name" className="font-medium">
        New deck
      </label>
      <div className="flex gap-2">
        <input
          // Remount with the returned value so a failed submit keeps the typed name.
          key={state.error ? `err-${state.typedName}` : "ok"}
          id="deck-name"
          name="name"
          type="text"
          defaultValue={state.typedName}
          placeholder="e.g. Spanish verbs"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "deck-name-error" : undefined}
          className="flex-1 rounded border border-zinc-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Creating…" : "Create"}
        </button>
      </div>
      {state.error && (
        <p id="deck-name-error" role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
