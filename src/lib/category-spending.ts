import { roundMoney } from './allowance';
import { parseDateOnly, toDateOnly } from './dates';
import { supabase } from './supabase';

/**
 * Per-category monthly spending for the category limits (PLAN.md step 20).
 * A limit is measured against the calendar month of the transaction date.
 */

/** First and last day (`YYYY-MM-DD`) of the month that contains `date`. */
export function monthBounds(date: Date): { start: string; end: string } {
  const year = date.getFullYear();
  const month = date.getMonth();

  return {
    start: toDateOnly(new Date(year, month, 1)),
    end: toDateOnly(new Date(year, month + 1, 0)),
  };
}

/** Expenses per category for the month of `monthDate`, or null on failure. */
export async function fetchCategoryMonthSpending(
  userId: string,
  monthDate: Date,
): Promise<Map<string, number> | null> {
  const { start, end } = monthBounds(monthDate);

  const { data, error } = await supabase
    .from('transactions')
    .select('category_id, amount')
    .eq('user_id', userId)
    .eq('type', 'expense')
    .gte('date', start)
    .lte('date', end);

  if (error) {
    console.warn('Loading category spending failed:', error.message);
    return null;
  }

  const spending = new Map<string, number>();
  for (const row of data) {
    if (!row.category_id) continue;
    const total = (spending.get(row.category_id) ?? 0) + Number(row.amount);
    spending.set(row.category_id, roundMoney(total));
  }

  return spending;
}

/**
 * Expenses in one category for the month of a `YYYY-MM-DD` date, or null when
 * the total cannot be read (the caller then skips the warning).
 */
export async function fetchCategoryMonthSpent(
  userId: string,
  categoryId: string,
  date: string,
): Promise<number | null> {
  const { start, end } = monthBounds(parseDateOnly(date));

  const { data, error } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .eq('type', 'expense')
    .eq('category_id', categoryId)
    .gte('date', start)
    .lte('date', end);

  if (error) {
    console.warn('Loading the category total failed:', error.message);
    return null;
  }

  return roundMoney(data.reduce((total, row) => total + Number(row.amount), 0));
}
