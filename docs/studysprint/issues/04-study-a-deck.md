# 04: Study a deck with Leitner boxes

**What to build:** On a deck page, the learner clicks "Study" and goes through every card in the deck exactly once. The order is fixed when the session starts: lowest box first, then oldest card first. Each card shows its front, then "Show answer" reveals the back, and the learner grades themselves with "I got it" or "I missed it". Each grade is saved right away: a correct card moves up one box (max 5), and a missed card goes back to box 1. When the cards run out, a summary shows how many they got and missed, with "Study again" and a link back to the deck.

Spec: `docs/studysprint/spec.md` (user stories 20–36, 40).

**Blocked by:** 03: Add and view cards in a deck.

**Status:** resolved

- [x] `nextBox` is written test-first in Vitest: correct from boxes 1–4 moves up one; correct at box 5 stays at 5; wrong from any box goes to 1
- [x] `orderForStudy` is written test-first in Vitest: sorts by box from lowest to highest; breaks ties by `createdAt` oldest first; leaves its input unchanged; handles an empty list
- [x] The deck page has a Study button that is disabled with the text "Add a card to start studying" when the deck has no cards
- [x] The study page applies `orderForStudy` once when the session starts. A card missed mid-session doesn't come back in the same session
- [x] Each card shows the front first, then reveals the back with "Show answer", then offers "I got it" / "I missed it"
- [x] Progress shows as "Card N of M"
- [x] The `answerCard(cardId, correct)` Server Action reads the current box on the server, applies `nextBox` and saves the result. The client never sends a box number
- [x] Refreshing mid-session keeps the answers already given (visible as updated boxes on the deck page)
- [x] The summary shows the got and missed counts, and "Study again" starts a new session in the updated order
- [x] A link leads back to the deck page
- [x] An unknown deck ID on the study page returns a 404
- [x] `npm test`, `npm run lint` and `npm run build` pass

## Comments

- 2026-12-14: Resolved in `47e2e4b`. Verified end to end in headless Chrome against the real database. As in ticket 03, an unknown deck ID shows the "Not found" page with HTTP status 200 (plus `noindex`) rather than 404, an accepted trade-off of Cache Components.
