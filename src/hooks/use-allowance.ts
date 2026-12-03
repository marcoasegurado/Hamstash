import { useCallback, useEffect, useMemo, useState } from 'react';

import { roundMoney, summarizeAllowance, type AllowanceSummary } from '@/lib/allowance';
import { notifyDataChanged } from '@/lib/data-events';
import { isValidDateOnly, parseDateOnly, toDateOnly } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import type { Allowance } from '@/types/models';

import { useAuth } from './use-auth';

export type SaveAllowanceInput = {
  amount: number;
  /** YYYY-MM-DD */
  receivedDate: string;
  /** YYYY-MM-DD */
  nextDate: string;
};

export type SaveAllowanceResult = {
  error: string | null;
};

type UseAllowanceResult = {
  allowance: Allowance | null;
  spent: number;
  income: number;
  summary: AllowanceSummary | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  saveAllowance: (input: SaveAllowanceInput) => Promise<SaveAllowanceResult>;
  refetch: () => Promise<void>;
  /** Reloads without the full-card skeleton, for background refreshes. */
  refresh: () => Promise<void>;
};

const LOAD_ERROR = 'Could not load your allowance. Try again in a moment.';
const SPEND_ERROR = 'Could not load your spending for this allowance.';
const SAVE_ERROR = 'Could not save your allowance. Try again in a moment.';

/**
 * Reads the latest allowance row for the signed-in user plus the income and
 * expenses made since it started. Saving inserts a new row; the latest row is
 * the current one.
 */
export function useAllowance(): UseAllowanceResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [spent, setSpent] = useState(0);
  const [income, setIncome] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!userId) {
      setAllowance(null);
      setSpent(0);
      setIncome(0);
      setError(null);
      setIsLoading(false);
      return;
    }

    if (!silent) setIsLoading(true);
    setError(null);

    const { data: allowanceRow, error: allowanceError } = await supabase
      .from('allowances')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (allowanceError) {
      console.warn('Loading the allowance failed:', allowanceError.message);
      setError(LOAD_ERROR);
      setIsLoading(false);
      return;
    }

    // Without an allowance, fall back to the current month for the Home cards.
    const now = new Date();
    const periodStart =
      allowanceRow?.received_date ??
      toDateOnly(new Date(now.getFullYear(), now.getMonth(), 1));

    const { data: rows, error: totalsError } = await supabase
      .from('transactions')
      .select('amount, type')
      .eq('user_id', userId)
      .gte('date', periodStart);

    if (totalsError) {
      console.warn('Loading allowance totals failed:', totalsError.message);
      setAllowance(allowanceRow);
      setSpent(0);
      setIncome(0);
      setError(SPEND_ERROR);
      setIsLoading(false);
      return;
    }

    let totalSpent = 0;
    let totalIncome = 0;

    for (const row of rows ?? []) {
      const amount = Number(row.amount);
      if (row.type === 'expense') totalSpent += amount;
      else totalIncome += amount;
    }

    setAllowance(allowanceRow);
    setSpent(totalSpent);
    setIncome(totalIncome);
    setIsLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const saveAllowance = useCallback(
    async ({ amount, receivedDate, nextDate }: SaveAllowanceInput): Promise<SaveAllowanceResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to save an allowance.' };
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        return { error: 'Enter an allowance greater than zero.' };
      }
      if (!isValidDateOnly(receivedDate) || !isValidDateOnly(nextDate)) {
        return { error: 'Pick a valid received and next allowance date.' };
      }
      if (parseDateOnly(nextDate) < parseDateOnly(receivedDate)) {
        return { error: 'The next allowance date must be on or after the received date.' };
      }

      setIsSaving(true);
      setError(null);

      const { data, error: insertError } = await supabase
        .from('allowances')
        .insert({
          user_id: userId,
          amount: roundMoney(amount),
          received_date: receivedDate,
          next_date: nextDate,
        })
        .select('*')
        .single();

      if (insertError) {
        console.warn('Saving the allowance failed:', insertError.message);
        setIsSaving(false);
        return { error: SAVE_ERROR };
      }

      setAllowance(data);
      // Recalculate spending for the new allowance period.
      await load(true);
      setIsSaving(false);
      notifyDataChanged();

      return { error: null };
    },
    [userId, load],
  );

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  const summary = useMemo(
    () =>
      allowance
        ? summarizeAllowance({
            amount: allowance.amount,
            income,
            spent,
            nextDate: allowance.next_date,
          })
        : null,
    [allowance, spent, income],
  );

  return {
    allowance,
    spent,
    income,
    summary,
    isLoading,
    isSaving,
    error,
    saveAllowance,
    refetch: load,
    refresh,
  };
}
