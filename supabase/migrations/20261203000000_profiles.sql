-- Hamstash — usernames for email/password accounts.
-- Run after 20261130000000_init.sql (Supabase dashboard → SQL Editor → Run).

-- ---------------------------------------------------------------------------
-- profiles
-- One row per account: the username shown in the app and used to log in.
-- Supabase Auth only knows emails, so the alias lives here. The account keeps
-- its real email, which is what password recovery sends mail to.
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  username    text not null check (username ~ '^[a-z0-9_]{3,20}$')
);

-- Usernames are stored lowercase, so a plain unique index is case-insensitive.
create unique index if not exists profiles_username_key
  on public.profiles (username);

-- ---------------------------------------------------------------------------
-- Row Level Security: a user only sees and edits their own profile.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists profiles_delete_own on public.profiles;
create policy profiles_delete_own on public.profiles
  for delete to authenticated
  using (id = (select auth.uid()));

revoke all on public.profiles from anon;
grant select, insert, update, delete on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Create the profile from the username sent with sign-up.
-- A duplicate username makes the insert fail, which also cancels the sign-up,
-- so two accounts can never share a username.
-- ---------------------------------------------------------------------------

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
begin
  v_username := nullif(btrim(lower(coalesce(new.raw_user_meta_data ->> 'username', ''))), '');

  -- Accounts created before usernames existed simply have no profile row.
  if v_username is null then
    return new;
  end if;

  insert into public.profiles (id, username)
  values (new.id, v_username);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;

create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row
  execute function public.create_profile_for_new_user();

-- ---------------------------------------------------------------------------
-- Username → email, needed before the user is signed in (login).
--
-- Trade-off: this function must run for `anon` and returns the account's
-- email, so anyone holding the publishable key can map a *known* username to
-- its email. It never lists usernames, and it is the cheapest way to keep
-- login working without an Edge Function. Revisit if that matters later.
-- ---------------------------------------------------------------------------

create or replace function public.email_for_username(p_username text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email::text
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.username = lower(btrim(p_username))
  limit 1;
$$;

revoke all on function public.email_for_username(text) from public;
grant execute on function public.email_for_username(text) to anon, authenticated;
