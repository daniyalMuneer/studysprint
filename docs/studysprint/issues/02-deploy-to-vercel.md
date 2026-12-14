# 02: Deploy to Vercel

**What to build:** The deck list and deck creation from ticket 01 work on a live Vercel URL against the real Supabase database. Deploying while the app is tiny shows production works end to end, and after this every push redeploys on its own.

Spec: `docs/studysprint/spec.md` (Further Notes: Deployment).

**Blocked by:** 01: Create and list decks.

**Status:** resolved

- [x] The Vercel project is connected to the GitHub repo
- [x] `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set as Vercel environment variables, with no `NEXT_PUBLIC_` prefix
- [x] No `.env*` file is in the repo, not even `.env.example`
- [x] On the live URL, the deck list loads and creating a deck works
- [x] The live URL is recorded in the repo's docs or README

## Comments

- 2026-12-14: Resolved. Live at https://studysprint-black.vercel.app, deployed from `main` with `SUPABASE_URL` and `SUPABASE_SECRET_KEY` set as Vercel environment variables (no `NEXT_PUBLIC_` prefix). Deck list loads and creating a deck works on the live URL. No `.env*` file is tracked. URL recorded in `README.md`.
