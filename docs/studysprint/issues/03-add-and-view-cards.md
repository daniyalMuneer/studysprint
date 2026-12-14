# 03: Add and view cards in a deck

**What to build:** A learner clicks a deck and lands on its page. It shows the deck name and every card's front, back and current box, or a friendly message if the deck has no cards. The "Add card" form takes a front and a back, and the new card appears straight away in box 1. The server trims both fields, requires both and caps each at 200 characters. An empty front shows exactly "Front is required". Opening a deck ID that doesn't exist shows a "Not found" page.

Spec: `docs/studysprint/spec.md` (user stories 9–19, 39).

**Blocked by:** 01: Create and list decks.

**Status:** ready-for-agent

- [ ] `validateCard` is written test-first in Vitest:
  - it trims both fields
  - an empty or spaces-only front gives exactly `Front is required`
  - an empty or spaces-only back gives `Back is required`
  - each field accepts exactly 200 characters and rejects 201 with `Front must be 200 characters or fewer` / `Back must be 200 characters or fewer`
  - errors for both fields are reported together
- [ ] The deck page lists cards oldest first, showing front, back and box, with an empty-state message
- [ ] The `addCard` Server Action validates on the server, inserts the card (box comes from the database default of 1) and refreshes the page
- [ ] Validation errors show next to their fields and keep the typed input
- [ ] An unknown or malformed deck ID returns a 404
- [ ] A link leads back to the deck list
- [ ] No delete or edit controls (out of scope)
- [ ] `npm test`, `npm run lint` and `npm run build` pass
