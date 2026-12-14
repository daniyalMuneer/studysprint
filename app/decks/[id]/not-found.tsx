import Link from "next/link";

export default function DeckNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-6 py-12">
      <h1 className="text-3xl font-semibold">Not found</h1>
      <p className="text-zinc-600">This deck doesn&apos;t exist.</p>
      <Link href="/" className="text-sm text-zinc-600 hover:underline">
        ← All decks
      </Link>
    </main>
  );
}
