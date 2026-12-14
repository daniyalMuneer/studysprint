# StudySprint

A flashcard app: make decks of cards and study them with Leitner boxes.

**Live app:** https://studysprint-black.vercel.app

## Stack

Next.js (App Router, TypeScript), Tailwind, Supabase Postgres, Vitest. Deployed on Vercel.

## Running locally

```
npm install
npm run dev
```

Other commands: `npm test`, `npm run lint`, `npm run build`.

## Configuration

The app needs two server-only environment variables. Set them in `.env.local` for local work (it's git-ignored) and in the Vercel project settings for deploys:

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`

Neither ever gets a `NEXT_PUBLIC_` prefix. The database is reached only from the server.

## Database

Run `supabase/schema.sql` once in the Supabase SQL editor. It creates the tables with Row Level Security on and no policies, and grants the server's role only the access the app uses.

## Docs

- PRD: `docs/studysprint/spec.md`
- Tickets: `docs/studysprint/issues/`
