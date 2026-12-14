import Link from "next/link";
import { Suspense } from "react";
import { DeckDetails } from "./deck-details";

export default function DeckPage({ params }: PageProps<"/decks/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <Link href="/" className="text-sm text-zinc-600 hover:underline">
        ← All decks
      </Link>
      <Suspense fallback={<p className="text-zinc-500">Loading deck…</p>}>
        <DeckDetails params={params} />
      </Suspense>
    </main>
  );
}
