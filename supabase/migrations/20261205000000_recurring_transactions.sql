-- PLAN.md step 22: recurring transactions.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

-- ---------------------------------------------------------------------------
-- Recurring schedules
-- ---------------------------------------------------------------------------

create table if not exists public.recurring_transactions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  created_at     timestamptz not null default now(),
  type           text not null check (type in ('expense', 'income')),
  amount         numeric(12, 2) not null check (amount > 0),
  category_id    uuid references public.categories (id) on delete set null,
  note           text,
  frequency      text not null check (frequency in ('weekly', 'monthly')),
  start_date     date not null,
  next_run_date  date not null,
  active         boolean not null default true,
  constraint recurring_dates_in_order check (next_run_date >= start_date)
);

-- A generated transaction keeps a link to the schedule that made it. Dropping
-- the schedule keeps the history (the link becomes null).
alter table public.transactions
  add column if not exists recurring_id uuid
    references public.recurring_transactions (id) on delete set null;

-- One row per schedule occurrence. A null recurring_id is not a duplicate, so
-- manual transactions are unaffected.
do $$
begin
  alter table public.transactions
    add constraint transactions_recurring_occurrence_key
    unique (recurring_id, date);
exception
  when duplicate_object then null;
end;
$$;

create index if not exists recurring_user_next_run_idx
  on public.recurring_transactions (user_id, active, next_run_date);

create index if not exists transactions_recurring_id_idx
  on public.transactions (recurring_id);

-- ---------------------------------------------------------------------------
-- Cross-user ownership
-- A schedule may only point at a category owned by the same user, and a
-- transaction may only point at a schedule owned by the same user.
-- ---------------------------------------------------------------------------

drop trigger if exists recurring_category_owner on public.recurring_transactions;

create trigger recurring_category_owner
  before insert or update on public.recurring_transactions
  for each row
  execute function public.enforce_transaction_category_owner();

create or replace function public.enforce_transaction_recurring_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.recurring_id is not null then
    if not exists (
      select 1
      from public.recurring_transactions r
      where r.id = new.recurring_id
        and r.user_id = new.user_id
    ) then
      raise exception 'Recurring schedule % does not belong to this user', new.recurring_id
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists transactions_recurring_owner on public.transactions;

create trigger transactions_recurring_owner
  before insert or update on public.transactions
  for each row
  execute function public.enforce_transaction_recurring_owner();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.recurring_transactions enable row level security;

drop policy if exists recurring_select_own on public.recurring_transactions;
create policy recurring_select_own on public.recurring_transactions
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists recurring_insert_own on public.recurring_transactions;
create policy recurring_insert_own on public.recurring_transactions
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = recurring_transactions.category_id
          and c.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists recurring_update_own on public.recurring_transactions;
create policy recurring_update_own on public.recurring_transactions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      category_id is null
      or exists (
        select 1
        from public.categories c
        where c.id = recurring_transactions.category_id
          and c.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists recurring_delete_own on public.recurring_transactions;
create policy recurring_delete_own on public.recurring_transactions
  for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.recurring_transactions from anon;
grant select, insert, update, delete
  on public.recurring_transactions
  to authenticated;

-- ---------------------------------------------------------------------------
-- Next occurrence
-- Weekly moves 7 days. Monthly keeps the same day number, clamped to the last
-- day of the next month (Jan 31 -> Feb 28/29).
-- ---------------------------------------------------------------------------

create or replace function public.next_recurring_date(p_date date, p_frequency text)
returns date
language plpgsql
immutable
set search_path = public
as $$
declare
  v_next_month date;
  v_last_day int;
  v_day int;
begin
  if p_frequency = 'weekly' then
    return p_date + 7;
  end if;

  if p_frequency <> 'monthly' then
    raise exception 'Unknown recurring frequency: %', p_frequency
      using errcode = '22023';
  end if;

  v_next_month := (date_trunc('month', p_date) + interval '1 month')::date;
  v_last_day := extract(
    day from (date_trunc('month', v_next_month) + interval '1 month - 1 day')
  )::int;
  v_day := least(extract(day from p_date)::int, v_last_day);

  return v_next_month + (v_day - 1);
end;
$$;

-- ---------------------------------------------------------------------------
-- Create every due transaction, exactly once
-- The unique (recurring_id, date) constraint makes repeated calls safe. The
-- caller may pass the phone's local date so "today" is not the server's day.
-- ---------------------------------------------------------------------------

create or replace function public.run_due_recurring(p_today date default current_date)
returns integer
language plpgsql
set search_path = public
as $$
declare
  v_today date := coalesce(p_today, current_date);
  v_item record;
  v_run date;
  v_next date;
  v_inserted int;
  v_total int := 0;
begin
  if auth.uid() is null then
    return 0;
  end if;

  for v_item in
    select *
    from public.recurring_transactions
    where user_id = auth.uid()
      and active = true
      and next_run_date <= v_today
    order by next_run_date
    for update
  loop
    v_run := v_item.next_run_date;

    while v_run <= v_today loop
      insert into public.transactions (
        user_id,
        type,
        amount,
        category_id,
        date,
        note,
        recurring_id
      )
      values (
        v_item.user_id,
        v_item.type,
        v_item.amount,
        v_item.category_id,
        v_run,
        v_item.note,
        v_item.id
      )
      on conflict (recurring_id, date) do nothing;

      get diagnostics v_inserted = row_count;
      v_total := v_total + v_inserted;

      v_next := public.next_recurring_date(v_run, v_item.frequency);
      if v_next <= v_run then
        raise exception 'Recurring schedule % does not advance', v_item.id;
      end if;
      v_run := v_next;
    end loop;

    update public.recurring_transactions
      set next_run_date = v_run
      where id = v_item.id;
  end loop;

  return v_total;
end;
$$;

revoke all on function public.run_due_recurring(date) from public;
grant execute on function public.run_due_recurring(date) to authenticated;

revoke all on function public.next_recurring_date(date, text) from public;
grant execute on function public.next_recurring_date(date, text) to authenticated;

-- Make the new table and RPC visible to PostgREST immediately.
notify pgrst, 'reload schema';
