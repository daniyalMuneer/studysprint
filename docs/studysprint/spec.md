# StudySprint MVP

Status: ready-for-agent

## Problem Statement

A learner wants to memorise a set of facts (vocabulary, definitions, exam answers) using flashcards. Paper cards and plain notes don't track which facts the learner already knows, so they waste time re-reading the easy cards and don't see the hard ones often enough. They want a simple web app where they can write their own cards and study them in an order that puts the cards they struggle with first.

## Solution

StudySprint is a small web app with no login. A learner creates a **deck**, adds **cards** to it (a **front** with the question and a **back** with the answer) and then **studies** the deck.

Studying uses the **Leitner system**. Every card sits in one of five **boxes**, and new cards start in box 1. In a **study session** the learner sees each card's front, reveals the back, and grades themselves with "I got it" or "I missed it". Getting a card right moves it up one box (to a maximum of box 5). Missing it sends it back to box 1. Each session shows cards from the lowest box first, so the cards the learner knows least always come first. The session ends with a summary and an option to study again.

All decks are shared: anyone with the URL sees and studies the same decks. This is a demo app with no accounts.

## User Stories

### Decks

1. As a learner, I want to see a list of all decks on the home page, so that I can pick one to work with.
2. As a learner, I want to create a new deck by typing a name, so that I can group related cards together.
3. As a learner, I want my new deck to appear in the list right after I create it, so that I know it was saved.
4. As a learner, I want spaces around a deck name removed, so that names stay tidy.
5. As a learner, I want to be told when I try to create a deck without a name, so that I don't end up with blank decks.
6. As a learner, I want to be told when a deck name is longer than 100 characters, so that names stay readable.
7. As a learner, I want to open a deck from the list, so that I can see and manage its cards.
8. As a learner, I want a helpful message when there are no decks yet, so that I know to create one.

### Cards

9. As a learner, I want to see all cards in a deck, with their front, back and current box, so that I can review what I've written and how well I know each card.
10. As a learner, I want to add a card with a front and a back, so that I can build up the deck.
11. As a learner, I want new cards to start in box 1, so that they're treated as not yet learned.
12. As a learner, I want spaces around the front and back removed, so that cards stay tidy.
13. As a learner, I want to see exactly "Front is required" when I leave the front empty, so that I know what to fix.
14. As a learner, I want to be told when the back is empty, so that every card has an answer.
15. As a learner, I want to be told when the front or back is longer than 200 characters, so that cards stay short enough to study.
16. As a learner, I want my typed input kept when a card fails validation, so that I don't have to retype it.
17. As a learner, I want the new card to appear in the deck right after I add it, so that I know it was saved.
18. As a learner, I want a helpful message when a deck has no cards yet, so that I know to add some.
19. As a learner, I want to see a "Not found" page when I open a deck that doesn't exist, so that a broken link doesn't look like an empty deck.

### Studying

20. As a learner, I want a "Study" button on the deck page, so that I can start a study session.
21. As a learner, I want the Study button disabled with the text "Add a card to start studying" when the deck has no cards, so that I don't open an empty session.
22. As a learner, I want cards in the lowest box shown first, so that I spend time on the cards I know least.
23. As a learner, I want cards in the same box shown oldest first, so that the order is predictable.
24. As a learner, I want to see only the front of a card at first, so that I can try to remember the answer.
25. As a learner, I want a "Show answer" button that reveals the back, so that I can check myself.
26. As a learner, I want "I got it" and "I missed it" buttons after revealing the answer, so that I can grade myself honestly.
27. As a learner, I want a card I got right to move up one box, so that I see it less urgently next time.
28. As a learner, I want a card already in box 5 to stay in box 5 when I get it right, so that the box never goes past the top.
29. As a learner, I want a card I missed to go back to box 1, so that it comes first next session.
30. As a learner, I want each answer saved right away, so that closing the tab mid-session doesn't lose the answers I've already given.
31. As a learner, I want every card in the deck shown exactly once per session, so that the session has a clear end.
32. As a learner, I want the session order fixed when the session starts, so that a card I just missed doesn't keep coming back in the same session.
33. As a learner, I want to see my progress through the session (e.g. "Card 3 of 10"), so that I know how much is left.
34. As a learner, I want a summary at the end showing how many I got and how many I missed, so that I can see how I did.
35. As a learner, I want a "Study again" button on the summary, so that I can start a new session with the updated order.
36. As a learner, I want a way back to the deck from the study screen, so that I can stop early or add more cards.

### Trust and safety

37. As the app owner, I want the database reached only from the server, so that the secret key never reaches a browser.
38. As the app owner, I want Row Level Security on with no policies, so that the public anon key can't read or change any data.
39. As the app owner, I want validation enforced on the server and backed by database checks, so that bad data can't get in even if the form is bypassed.
40. As the app owner, I want the client unable to set a card's box, so that the box only changes through the Leitner rules.

## Implementation Decisions

### Domain vocabulary

- **Deck**: a named group of cards.
- **Card**: belongs to one deck; has a **front** (question), a **back** (answer) and a **box**.
- **Box**: a whole number from 1 to 5; 1 means least known.
- **Study session**: one pass through every card in a deck, in study order.
- **Study order**: box from lowest to highest, then the card's creation time from oldest to newest.

### Modules

- **Study rules module** (pure TypeScript, no I/O). It is the only module with logic and the only test seam. Its interface:
  - `nextBox(box, correct)` returns the new box: `min(box + 1, 5)` when correct, `1` when wrong.
  - `orderForStudy(cards)` returns a new array sorted by box from lowest to highest, then `createdAt` from oldest to newest. It doesn't modify its input.
  - `validateDeckName(input)` trims the input, then returns either the clean name or an error message: `Deck name is required` when empty, `Deck name must be 100 characters or fewer` when too long.
  - `validateCard(front, back)` trims both values, then returns either the clean front and back or error messages per field. An empty front gives exactly `Front is required` (required by the brief). An empty back gives `Back is required`. Over 200 characters gives `Front must be 200 characters or fewer` / `Back must be 200 characters or fewer`.
- **Database client module**: server-only. It creates the Supabase client from `SUPABASE_URL` and `SUPABASE_SECRET_KEY` and fails the build if a Client Component imports it.
- **Server Actions** (thin; they validate, call the study rules module, then read or write the database):
  - `createDeck(name)`
  - `addCard(deckId, front, back)`: `deckId` is bound on the server page (`addCard.bind(null, deck.id)`) and is checked to be a UUID; `front` and `back` come from the form data. It returns field errors with the typed input so the form keeps it.
  - `answerCard(cardId, correct)`: reads the card's current box on the server, applies `nextBox` and writes the result. The client sends only the card ID and whether the answer was correct, never a box number.
- **Pages** (three routes):
  - Home: the deck list and the "New deck" form.
  - Deck page: the deck's cards with their boxes, the "Add card" form and the Study button (disabled for an empty deck). An unknown deck ID returns a 404.
  - Study page: loads the deck's cards, applies `orderForStudy` once when the session starts, and runs the session in a Client Component that keeps the current position, the revealed state and the got/missed counts. It calls `answerCard` after each grade and shows the summary with "Study again" at the end.

### Schema

- `decks`: `id` (uuid, primary key, default random), `name` (text, required, 1–100 characters), `created_at` (timestamp, default now).
- `cards`: `id` (uuid, primary key, default random), `deck_id` (required, references `decks`), `front` and `back` (text, required, must already be trimmed, 1–200 characters), `box` (int, default 1, 1–5), `created_at` (timestamp, default now). There's an index on `deck_id`.
- Row Level Security is on for both tables with no policies. The app uses only the secret key, from the server.
- The database checks are a backstop. The server validates first and returns friendly messages.

### Configuration

- Environment variables: `SUPABASE_URL` and `SUPABASE_SECRET_KEY`, server-only. Neither ever gets a `NEXT_PUBLIC_` prefix. No `.env*` file is ever committed.

## Testing Decisions

- **What makes a good test:** it calls the study rules module's public functions with plain inputs and checks only the returned values. It doesn't check how they work inside, mock anything, or touch the database or React.
- **Tested module:** only the study rules module, with Vitest, written test-first.
  - `nextBox`: correct from boxes 1–4 moves up one; correct at box 5 stays at 5; wrong from any box goes to 1.
  - `orderForStudy`: sorts by box from lowest to highest; breaks ties by `createdAt` oldest first; leaves its input unchanged; handles an empty list.
  - `validateDeckName`: trims; rejects empty and spaces-only names; accepts exactly 100 characters and rejects 101.
  - `validateCard`: trims both fields; an empty front gives exactly `Front is required`; rejects a spaces-only back; accepts exactly 200 characters and rejects 201 on each field; reports errors for both fields together.
- **Not unit-tested:** Server Actions, the database client and pages. They stay thin and get a manual check against the real Supabase database: create a deck, add cards, run a full session, then check the boxes on the deck page.
- **Prior art:** none. The repo has no tests yet. These are the first, and they set the pattern.
- Never delete or weaken a test to make it pass (from CLAUDE.md).

## Out of Scope

- Deleting decks or cards (a stretch goal for after the MVP is done).
- Editing or renaming decks and cards.
- Login, accounts or separate data for each user.
- AI features of any kind, and paid APIs.
- Time-based scheduling, due dates or review intervals.
- Typed answers or automatic answer checking.
- Stats, charts or study history.
- Resetting a deck's progress.
- Automated tests for Server Actions, pages or the database.

## Further Notes

- This is a 2-hour assignment, so the required parts come first. Add stretch goals only after the MVP is deployed.
- This project uses Next.js 16 with Cache Components turned on. Pages that read the database must follow the bundled Next.js 16 guidance on dynamic data (see `node_modules/next/dist/docs/`). Don't rely on older conventions.
- Deployment: Vercel. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as Vercel environment variables.
- The database schema lives in the repo and is run once by hand in the Supabase SQL editor.
