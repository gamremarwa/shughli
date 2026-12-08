alter table public.projects add column if not exists cost numeric(12,2);
alter table public.projects add column if not exists category text;
create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  monthly_goal numeric(12,2),
  currency text,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
drop policy if exists "owner only" on public.settings;
create policy "owner only" on public.settings for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
