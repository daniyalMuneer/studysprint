# 02: Deploy to Vercel

**What to build:** The deck list and deck creation from ticket 01 work on a live Vercel URL against the real Supabase database. Deploying while the app is tiny shows production works end to end, and after this every push redeploys on its own.

Spec: `docs/studysprint/spec.md` (Further Notes: Deployment).

**Blocked by:** 01: Create and list decks.

**Status:** ready-for-agent

- [ ] The Vercel project is connected to the GitHub repo
- [ ] `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set as Vercel environment variables, with no `NEXT_PUBLIC_` prefix
- [ ] No `.env*` file is in the repo, not even `.env.example`
- [ ] On the live URL, the deck list loads and creating a deck works
- [ ] The live URL is recorded in the repo's docs or README
