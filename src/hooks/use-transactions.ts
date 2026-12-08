import { useCallback, useState } from 'react';

import { roundMoney } from '@/lib/allowance';
import { notifyDataChanged } from '@/lib/data-events';
import { isValidDateOnly, nextRepeatDate } from '@/lib/dates';
import { runDueRecurring } from '@/lib/recurring';
import { supabase } from '@/lib/supabase';
import type { RecurringFrequency, Transaction, TransactionType } from '@/types/models';

import { useAuth } from './use-auth';

export type TransactionInput = {
  type: TransactionType;
  amount: number;
  categoryId: string | null;
  /** YYYY-MM-DD */
  date: string;
  note: string | null;
  /** New transactions only: also create a weekly/monthly schedule. */
  repeat?: RecurringFrequency | null;
};

export type TransactionResult = {
  error: string | null;
  transaction?: Transaction;
};

type UseTransactionsResult = {
  isSaving: boolean;
  addTransaction: (input: TransactionInput) => Promise<TransactionResult>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<TransactionResult>;
  getTransaction: (id: string) => Promise<TransactionResult>;
  /** Undo a just-created entry, optionally removing its repeat schedule too. */
  deleteTransaction: (
    id: string,
    recurringId?: string | null,
  ) => Promise<{ error: string | null }>;
};

const SAVE_ERROR = 'Could not save the transaction. Check your connection and try again.';
const UPDATE_ERROR = 'Could not save your changes. Check your connection and try again.';
const LOAD_ERROR = 'Could not load that transaction. Try again in a moment.';
const DELETE_ERROR = 'Could not undo the entry. Check your connection and try again.';
const NOT_FOUND_ERROR = 'That transaction could not be found.';
const REPEAT_ERROR =
  'Could not save the repeat schedule. Run the latest Supabase migration and try again.';

function validate(input: TransactionInput): string | null {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return 'Enter an amount greater than zero.';
  }
  if (!isValidDateOnly(input.date)) return 'Pick a valid date.';
  if (input.type === 'expense' && !input.categoryId) {
    return 'Pick a category for this expense.';
  }
  return null;
}

function toRow(input: TransactionInput) {
  return {
    type: input.type,
    amount: roundMoney(input.amount),
    category_id: input.categoryId,
    date: input.date,
    note: input.note?.trim() ? input.note.trim() : null,
  };
}

export function useTransactions(): UseTransactionsResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [isSaving, setIsSaving] = useState(false);

  const addTransaction = useCallback(
    async (input: TransactionInput): Promise<TransactionResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to add a transaction.' };
      }

      const validationError = validate(input);
      if (validationError) return { error: validationError };

      setIsSaving(true);

      // A repeat schedule is created first so the first transaction can point
      // at it (and show the repeat mark in History).
      const frequency = input.repeat ?? null;
      let recurringId: string | null = null;

      try {
        if (frequency) {
          const row = toRow(input);
          const { data: recurring, error: recurringError } = await supabase
            .from('recurring_transactions')
            .insert({
              user_id: userId,
              type: row.type,
              amount: row.amount,
              category_id: row.category_id,
              note: row.note,
              frequency,
              start_date: input.date,
              // The transaction below covers the start date, so the schedule
              // starts at the following occurrence.
              next_run_date: nextRepeatDate(input.date, frequency),
              active: true,
            })
            .select('id')
            .single();

          if (recurringError) {
            console.warn('Saving the repeat schedule failed:', recurringError.message);
            return { error: REPEAT_ERROR };
          }

          recurringId = recurring.id;
        }

        const { data, error } = await supabase
          .from('transactions')
          .insert({ user_id: userId, ...toRow(input), recurring_id: recurringId })
          .select('*')
          .single();

        if (error) {
          console.warn('Saving the transaction failed:', error.message);
          if (recurringId) {
            const { error: cleanupError } = await supabase
              .from('recurring_transactions')
              .delete()
              .eq('id', recurringId)
              .eq('user_id', userId);
            if (cleanupError) {
              console.warn('Cleaning up the repeat schedule failed:', cleanupError.message);
            }
          }
          return { error: SAVE_ERROR };
        }

        notifyDataChanged();

        // Catch up any occurrences that are already due (for a past start date).
        if (frequency) await runDueRecurring();

        return { error: null, transaction: data };
      } catch (error) {
        console.warn('Saving the transaction failed:', error);
        return { error: SAVE_ERROR };
      } finally {
        setIsSaving(false);
      }
    },
    [userId],
  );

  const updateTransaction = useCallback(
    async (id: string, input: TransactionInput): Promise<TransactionResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to edit a transaction.' };
      }

      const validationError = validate(input);
      if (validationError) return { error: validationError };

      setIsSaving(true);

      try {
        const { data, error } = await supabase
          .from('transactions')
          .update(toRow(input))
          .eq('id', id)
          .eq('user_id', userId)
          .select('*')
          .single();

        if (error) {
          console.warn('Editing the transaction failed:', error.message);
          return { error: UPDATE_ERROR };
        }

        notifyDataChanged();
        return { error: null, transaction: data };
      } catch (error) {
        console.warn('Editing the transaction failed:', error);
        return { error: UPDATE_ERROR };
      } finally {
        setIsSaving(false);
      }
    },
    [userId],
  );

  const getTransaction = useCallback(
    async (id: string): Promise<TransactionResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to view a transaction.' };
      }

      try {
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .eq('id', id)
          .eq('user_id', userId)
          .maybeSingle();

        if (error) {
          console.warn('Loading the transaction failed:', error.message);
          return { error: LOAD_ERROR };
        }
        if (!data) return { error: NOT_FOUND_ERROR };

        return { error: null, transaction: data };
      } catch (error) {
        console.warn('Loading the transaction failed:', error);
        return { error: LOAD_ERROR };
      }
    },
    [userId],
  );

  const deleteTransaction = useCallback(
    async (id: string, recurringId: string | null = null): Promise<{ error: string | null }> => {
      if (!userId) {
        return { error: 'You need to be logged in to undo an entry.' };
      }

      try {
        // The schedule goes first so the deleted entry is not recreated.
        if (recurringId) {
          const { error: scheduleError } = await supabase
            .from('recurring_transactions')
            .delete()
            .eq('id', recurringId)
            .eq('user_id', userId);

          if (scheduleError) {
            console.warn('Removing the repeat schedule failed:', scheduleError.message);
            return { error: DELETE_ERROR };
          }
        }

        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', id)
          .eq('user_id', userId);

        if (error) {
          console.warn('Undoing the transaction failed:', error.message);
          return { error: DELETE_ERROR };
        }

        notifyDataChanged();
        return { error: null };
      } catch (error) {
        console.warn('Undoing the transaction failed:', error);
        return { error: DELETE_ERROR };
      }
    },
    [userId],
  );

  return { isSaving, addTransaction, updateTransaction, getTransaction, deleteTransaction };
}
