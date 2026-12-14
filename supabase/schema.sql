-- StudySprint schema. Run once in the Supabase SQL editor.
-- The app reads and writes only from the server with the secret key.
-- RLS is on with no policies, so the public anon key can't touch these tables.

create table decks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references decks(id) on delete cascade,
  -- Required, trimmed, max 200 chars. The server validates first;
  -- these checks are the backstop.
  front text not null check (front = btrim(front) and char_length(front) between 1 and 200),
  back text not null check (back = btrim(back) and char_length(back) between 1 and 200),
  box int not null default 1 check (box between 1 and 5),
  created_at timestamptz not null default now()
);

create index cards_deck_id_idx on cards (deck_id);

alter table decks enable row level security;
alter table cards enable row level security;

-- The server's secret key acts as service_role. Newer Supabase projects
-- don't grant table access to API roles automatically, so grant only what
-- the app uses. anon and authenticated get nothing. No delete in the MVP,
-- and only cards are updated (their box).
grant select, insert on decks to service_role;
grant select, insert, update on cards to service_role;
