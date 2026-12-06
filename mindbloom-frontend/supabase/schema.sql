-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
create table if not exists public.mindbloom_users (
  client_id  text primary key,
  data       jsonb       not null default '{}'::jsonb,
  version    integer     not null default 1,
  updated_at timestamptz not null default now()
);

-- Lock the table down: with RLS on and no policies, the public "anon" key can read nothing.
-- The server uses the service_role key, which bypasses RLS.
alter table public.mindbloom_users enable row level security;
