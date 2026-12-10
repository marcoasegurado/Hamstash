import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { roundMoney, summarizeAllowance, type AllowanceSummary } from '@/lib/allowance';
import { notifyDataChanged } from '@/lib/data-events';
import { isValidDateOnly, parseDateOnly, toDateOnly } from '@/lib/dates';
import {
  CACHE_KEYS,
  isNetworkFailure,
  readCache,
  writeCache,
} from '@/lib/offline-cache';
import { applyQueue, readQueue } from '@/lib/offline-queue';
import { supabase } from '@/lib/supabase';
import type { Allowance, DisplayTransaction, Transaction } from '@/types/models';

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
  /** True when the numbers on screen come from the offline cache. */
  isOffline: boolean;
  error: string | null;
  saveAllowance: (input: SaveAllowanceInput) => Promise<SaveAllowanceResult>;
  refetch: () => Promise<void>;
  /** Reloads without the full-card skeleton, for background refreshes. */
  refresh: () => Promise<void>;
};

/** Shape stored in AsyncStorage so Home can open without the network. */
type AllowanceSnapshot = {
  allowance: Allowance | null;
  spent: number;
  income: number;
  /** The rows the totals were made from, so queued changes can be applied. */
  rows?: Transaction[];
};

const LOAD_ERROR = 'Could not load your allowance. Try again in a moment.';
const SPEND_ERROR = 'Could not load your spending for this allowance.';
const SAVE_ERROR = 'Could not save your allowance. Try again in a moment.';

/**
 * Reads the latest allowance row for the signed-in user plus the income and
 * expenses made since it started. Saving inserts a new row; the latest row is
 * the current one. The last good result is cached for offline reads.
 */
export function useAllowance(): UseAllowanceResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [spent, setSpent] = useState(0);
  const [income, setIncome] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Once a fetch lands, the state on screen is newer than the cache; a failed
  // background refresh must not replace it with older saved numbers.
  const hasLoaded = useRef(false);

  const load = useCallback(
    async (silent = false) => {
      if (!userId) {
        setAllowance(null);
        setSpent(0);
        setIncome(0);
        setError(null);
        setIsOffline(false);
        setIsLoading(false);
        hasLoaded.current = false;
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);

      const cached = await readCache<AllowanceSnapshot>(userId, CACHE_KEYS.allowance);
      const now = new Date();
      const monthStart = toDateOnly(new Date(now.getFullYear(), now.getMonth(), 1));

      /** Sums the rows after folding in anything still waiting to sync. */
      const totalsFor = async (
        rows: Transaction[],
        periodStart: string,
      ): Promise<{ spent: number; income: number }> => {
        const queued = await readQueue(userId);
        const merged: DisplayTransaction[] = applyQueue(rows, queued, userId, {
          from: periodStart,
        });

        let spent = 0;
        let income = 0;
        for (const row of merged) {
          const amount = Number(row.amount);
          if (row.type === 'expense') spent += amount;
          else income += amount;
        }
        return { spent, income };
      };

      /** Puts a cached snapshot (with queued changes) on screen. */
      const showSnapshot = async (snapshot: AllowanceSnapshot): Promise<void> => {
        const periodStart = snapshot.allowance?.received_date ?? monthStart;
        const totals = snapshot.rows
          ? await totalsFor(snapshot.rows, periodStart)
          : { spent: snapshot.spent, income: snapshot.income };

        setAllowance(snapshot.allowance);
        setSpent(totals.spent);
        setIncome(totals.income);
      };

      // Show the saved numbers right away on open, then let the fetch replace
      // them. When online this only prevents a spinner flash.
      if (cached && !silent && !hasLoaded.current) {
        await showSnapshot(cached);
        setIsLoading(false);
      }

      const fallBackToCache = async (
        failure: { message?: string; code?: string },
        message: string,
      ): Promise<void> => {
        const offline = isNetworkFailure(failure);

        if (!hasLoaded.current && cached) {
          await showSnapshot(cached);
        }

        // Offline shows the saved numbers with the pill; any other failure
        // keeps what is on screen and reports the problem.
        setIsOffline(offline);
        setError(offline ? null : message);
      };

      const { data: allowanceRow, error: allowanceError } = await supabase
        .from('allowances')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (allowanceError) {
        console.warn('Loading the allowance failed:', allowanceError.message);
        await fallBackToCache(allowanceError, LOAD_ERROR);
        setIsLoading(false);
        return;
      }

      // Without an allowance, fall back to the current month for the Home cards.
      const periodStart = allowanceRow?.received_date ?? monthStart;

      const { data: rows, error: totalsError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .gte('date', periodStart);

      if (totalsError) {
        console.warn('Loading allowance totals failed:', totalsError.message);
        // Keep the allowance row we did read if there is nothing cached to show.
        if (!hasLoaded.current && !cached) {
          setAllowance(allowanceRow);
          setSpent(0);
          setIncome(0);
        }
        await fallBackToCache(totalsError, SPEND_ERROR);
        setIsLoading(false);
        return;
      }

      const periodRows = rows ?? [];
      const { spent: totalSpent, income: totalIncome } = await totalsFor(
        periodRows,
        periodStart,
      );

      const snapshot: AllowanceSnapshot = {
        allowance: allowanceRow,
        spent: totalSpent,
        income: totalIncome,
        rows: periodRows,
      };

      setAllowance(allowanceRow);
      setSpent(totalSpent);
      setIncome(totalIncome);
      setIsOffline(false);
      setIsLoading(false);
      hasLoaded.current = true;
      void writeCache(userId, CACHE_KEYS.allowance, snapshot);
    },
    [userId],
  );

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
    isOffline,
    error,
    saveAllowance,
    refetch: load,
    refresh,
  };
}
