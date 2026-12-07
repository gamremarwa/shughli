-- شغلي: جداول قاعدة البيانات
-- انسخي هاد الملف كله والصقيه في Supabase → SQL Editor → Run

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  rating int check (rating between 0 and 5),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  price numeric(12,2) not null default 0,
  order_date date,
  due_date date,
  status text not null default 'active' check (status in ('active','done')),
  done_at date,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  amount numeric(12,2) not null,
  paid_at date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.pitches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  org text not null,
  idea text,
  contact text,
  cost numeric(12,2),
  ask_price numeric(12,2),
  their_offer numeric(12,2),
  final_price numeric(12,2),
  status text not null default 'idea' check (status in ('idea','sent','negotiating','accepted','rejected')),
  follow_up date,
  note text,
  project_id uuid references public.projects(id) on delete set null,
  created_at timestamptz not null default now()
);

-- الحماية: كل وحدة بتشوف وبتعدل بياناتها هي بس
do $$
declare t text;
begin
  foreach t in array array['clients','projects','payments','pitches'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "owner only" on public.%I', t);
    execute format(
      'create policy "owner only" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create index if not exists %I on public.%I (user_id)', t || '_user_idx', t);
  end loop;
end $$;
