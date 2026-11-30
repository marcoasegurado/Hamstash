-- Hamstash — initial schema, security, and default categories.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Or with the Supabase CLI: supabase db push

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  name        text not null check (length(btrim(name)) > 0),
  icon        text,
  color       text,
  is_default  boolean not null default false
);

create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  type         text not null check (type in ('expense', 'income')),
  amount       numeric(12,2) not null check (amount > 0),
  category_id  uuid references public.categories (id) on delete set null,
  date         date not null default current_date,
  note         text
);

create table if not exists public.allowances (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  created_at     timestamptz not null default now(),
  amount         numeric(12,2) not null check (amount >= 0),
  received_date  date not null,
  next_date      date not null
);

-- ---------------------------------------------------------------------------
-- Indexes (history lists by date, allowance lookup by latest row)
-- ---------------------------------------------------------------------------

create index if not exists categories_user_id_idx
  on public.categories (user_id);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, date desc, created_at desc);

create index if not exists transactions_category_id_idx
  on public.transactions (category_id);

create index if not exists allowances_user_created_idx
  on public.allowances (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Cross-user category protection
-- A transaction may only point at a category owned by the same user.
-- ---------------------------------------------------------------------------

create or replace function public.enforce_transaction_category_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.category_id is not null then
    if not exists (
      select 1
      from public.categories c
      where c.id = new.category_id
        and c.user_id = new.user_id
    ) then
      raise exception 'Category % does not belong to this user', new.category_id
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists transactions_category_owner on public.transactions;

create trigger transactions_category_owner
  before insert or update on public.transactions
  for each row
  execute function public.enforce_transaction_category_owner();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.categories   enable row level security;
alter table public.transactions enable row level security;
alter table public.allowances   enable row level security;

-- categories
drop policy if exists categories_select_own on public.categories;
create policy categories_select_own on public.categories
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists categories_insert_own on public.categories;
create policy categories_insert_own on public.categories
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists categories_update_own on public.categories;
create policy categories_update_own on public.categories
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists categories_delete_own on public.categories;
create policy categories_delete_own on public.categories
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- transactions
drop policy if exists transactions_select_own on public.transactions;
create policy transactions_select_own on public.transactions
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists transactions_insert_own on public.transactions;
create policy transactions_insert_own on public.transactions
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = transactions.category_id
          and c.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists transactions_update_own on public.transactions;
create policy transactions_update_own on public.transactions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = transactions.category_id
          and c.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists transactions_delete_own on public.transactions;
create policy transactions_delete_own on public.transactions
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- allowances
drop policy if exists allowances_select_own on public.allowances;
create policy allowances_select_own on public.allowances
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists allowances_insert_own on public.allowances;
create policy allowances_insert_own on public.allowances
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists allowances_update_own on public.allowances;
create policy allowances_update_own on public.allowances
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists allowances_delete_own on public.allowances;
create policy allowances_delete_own on public.allowances
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Privileges
-- The app only ever uses the anon key plus a signed-in user, so `anon`
-- gets nothing at the table level.
-- ---------------------------------------------------------------------------

revoke all on public.categories, public.transactions, public.allowances from anon;
grant select, insert, update, delete
  on public.categories, public.transactions, public.allowances
  to authenticated;

-- ---------------------------------------------------------------------------
-- Default categories for every new account
-- `color` is the icon/accent colour; the chip tint is derived in the app.
-- ---------------------------------------------------------------------------

create or replace function public.seed_default_categories()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (user_id, name, icon, color, is_default)
  values
    (new.id, 'Food',      'utensils',     '#EA580C', true),
    (new.id, 'Transport', 'bus',          '#2563EB', true),
    (new.id, 'School',    'book-open',    '#DB2777', true),
    (new.id, 'Load/Data', 'smartphone',   '#0891B2', true),
    (new.id, 'Shopping',  'shopping-bag', '#7C3AED', true),
    (new.id, 'Fun',       'gamepad-2',    '#16A34A', true),
    (new.id, 'Others',    'ellipsis',     '#6B6490', true);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_seed_categories on auth.users;

create trigger on_auth_user_created_seed_categories
  after insert on auth.users
  for each row
  execute function public.seed_default_categories();

-- Backfill: any account that already existed and has no categories yet.
insert into public.categories (user_id, name, icon, color, is_default)
select u.id, d.name, d.icon, d.color, true
from auth.users u
cross join (
  values
    ('Food',      'utensils',     '#EA580C'),
    ('Transport', 'bus',          '#2563EB'),
    ('School',    'book-open',    '#DB2777'),
    ('Load/Data', 'smartphone',   '#0891B2'),
    ('Shopping',  'shopping-bag', '#7C3AED'),
    ('Fun',       'gamepad-2',    '#16A34A'),
    ('Others',    'ellipsis',     '#6B6490')
) as d (name, icon, color)
where not exists (
  select 1 from public.categories c where c.user_id = u.id
);
