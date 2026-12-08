-- Handy Quote database. Paste all of this into Supabase: SQL Editor > New query > Run.

-- One row per user: whether they paid, and their business details.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  paid boolean not null default false,
  paid_at timestamptz,
  stripe_session text,
  business jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- One row per saved quote.
create table if not exists public.quotes (
  user_id uuid not null references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Is the signed-in user paid? Used by the rules below.
create or replace function public.is_paid() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select paid from public.profiles where id = auth.uid()), false)
$$;

alter table public.profiles enable row level security;
alter table public.quotes enable row level security;

-- Profiles: users read their own; they may change only their business details, never "paid".
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update
  using (auth.uid() = id and public.is_paid()) with check (auth.uid() = id);
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (business, updated_at) on public.profiles to authenticated;

-- Quotes: users read their own; only paid users can save, change or delete.
drop policy if exists "quotes read own" on public.quotes;
create policy "quotes read own" on public.quotes for select using (auth.uid() = user_id);
drop policy if exists "quotes insert paid" on public.quotes;
create policy "quotes insert paid" on public.quotes for insert with check (auth.uid() = user_id and public.is_paid());
drop policy if exists "quotes update paid" on public.quotes;
create policy "quotes update paid" on public.quotes for update using (auth.uid() = user_id and public.is_paid()) with check (auth.uid() = user_id);
drop policy if exists "quotes delete paid" on public.quotes;
create policy "quotes delete paid" on public.quotes for delete using (auth.uid() = user_id and public.is_paid());
revoke all on public.quotes from anon;
grant select, insert, update, delete on public.quotes to authenticated;
