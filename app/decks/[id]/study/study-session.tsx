"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { answerCard } from "@/app/actions";

// Type-only import: erased at build time, so no server code reaches the client.
import type { StudyCard } from "@/lib/decks";

type Props = { deckId: string; cards: StudyCard[] };

// Runs one pass through the cards in the order the server fixed.
export function StudySession({ deckId, cards }: Props) {
  const router = useRouter();
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [got, setGot] = useState(0);
  const [missed, setMissed] = useState(0);
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();
  const [restarting, startRestart] = useTransition();

  if (position >= cards.length) {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Session complete</h2>
        <p>
          You got <strong>{got}</strong> and missed <strong>{missed}</strong>.
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={restarting}
            // Reloads the cards on the server in their updated order.
            onClick={() => startRestart(() => router.refresh())}
            className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
          >
            {restarting ? "Starting…" : "Study again"}
          </button>
          <Link href={`/decks/${deckId}`} className="text-sm text-zinc-600 hover:underline">
            Back to deck
          </Link>
        </div>
      </section>
    );
  }

  const card = cards[position];

  function grade(correct: boolean) {
    setError(undefined);
    startSaving(async () => {
      const result = await answerCard(card.id, correct);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (correct) setGot((n) => n + 1);
      else setMissed((n) => n + 1);
      setRevealed(false);
      setPosition((p) => p + 1);
    });
  }

  return (
    <section className="flex flex-col gap-4">
      <p className="text-sm text-zinc-500">
        Card {position + 1} of {cards.length}
      </p>
      <div className="flex flex-col gap-3 rounded border border-zinc-200 px-6 py-8">
        <p className="break-words text-2xl">{card.front}</p>
        {revealed && <p className="break-words text-xl text-zinc-700">{card.back}</p>}
      </div>
      {revealed ? (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => grade(true)}
            className="rounded bg-green-700 px-4 py-2 text-white disabled:opacity-50"
          >
            I got it
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => grade(false)}
            className="rounded bg-red-700 px-4 py-2 text-white disabled:opacity-50"
          >
            I missed it
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="self-start rounded bg-zinc-900 px-4 py-2 text-white"
        >
          Show answer
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
