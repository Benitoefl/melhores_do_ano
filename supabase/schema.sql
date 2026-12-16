-- Execute este script no SQL Editor do seu projeto no Supabase
-- (Menu lateral esquerdo -> SQL Editor -> New query -> Cole e clique em Run)

create table if not exists public.ballots (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_agent text,
  votes jsonb not null
);

create index if not exists ballots_created_at_idx
  on public.ballots (created_at asc);

create table if not exists public.app_settings (
  key text primary key,
  value text not null
);

insert into public.app_settings (key, value)
values ('voting_open', 'true')
on conflict (key) do nothing;

-- Bloqueia acesso público direto via anon key.
-- Apenas o backend (Vercel / Express) com SERVICE_ROLE_KEY acessa os dados.
alter table public.ballots enable row level security;
alter table public.app_settings enable row level security;
