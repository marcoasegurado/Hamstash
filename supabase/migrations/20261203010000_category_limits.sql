-- PLAN.md step 20: optional monthly spending limit per category.
-- RLS is unchanged: a category limit is just another column on a row the
-- owner already controls.

alter table public.categories
  add column if not exists monthly_limit numeric(12, 2)
    check (monthly_limit is null or monthly_limit > 0);
