# 01: Create and list decks

**What to build:** A learner opens the home page and sees every deck, or a friendly message if there are none yet. They type a name into the "New deck" form and the deck appears in the list straight away. The server trims the name and rejects empty names and names over 100 characters, showing the error next to the form. This is the first tracer bullet: it proves the whole stack works (page, Server Action, study rules module, Supabase) and replaces the Next.js starter page.

Spec: `docs/studysprint/spec.md` (user stories 1–8, 37–39).

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] The schema is run once in the Supabase SQL editor, and both tables exist with Row Level Security on and no policies
- [ ] `validateDeckName` is written test-first in Vitest: it trims; rejects empty and spaces-only names with `Deck name is required`; accepts exactly 100 characters; rejects 101 with `Deck name must be 100 characters or fewer`
- [ ] The Next.js starter page is replaced by the deck list, ordered oldest first, with an empty-state message when there are no decks
- [ ] The `createDeck` Server Action validates on the server, inserts the deck and refreshes the list
- [ ] A validation error shows next to the form and keeps the typed name
- [ ] Database access happens only on the server, using the server-only client and `SUPABASE_SECRET_KEY`. No `NEXT_PUBLIC_` key exists
- [ ] Each deck in the list links to its deck page (that page can 404 until ticket 03)
- [ ] Pages that read the database follow the bundled Next.js 16 guidance for Cache Components and dynamic data
- [ ] `npm test`, `npm run lint` and `npm run build` pass
