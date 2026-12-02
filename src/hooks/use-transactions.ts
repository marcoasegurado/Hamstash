import { useCallback, useState } from 'react';

import { roundMoney } from '@/lib/allowance';
import { notifyDataChanged } from '@/lib/data-events';
import { isValidDateOnly } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import type { Transaction, TransactionType } from '@/types/models';

import { useAuth } from './use-auth';

export type TransactionInput = {
  type: TransactionType;
  amount: number;
  categoryId: string | null;
  /** YYYY-MM-DD */
  date: string;
  note: string | null;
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
};

const SAVE_ERROR = 'Could not save the transaction. Check your connection and try again.';
const UPDATE_ERROR = 'Could not save your changes. Check your connection and try again.';
const LOAD_ERROR = 'Could not load that transaction. Try again in a moment.';
const NOT_FOUND_ERROR = 'That transaction could not be found.';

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

      try {
        const { data, error } = await supabase
          .from('transactions')
          .insert({ user_id: userId, ...toRow(input) })
          .select('*')
          .single();

        if (error) {
          console.warn('Saving the transaction failed:', error.message);
          return { error: SAVE_ERROR };
        }

        notifyDataChanged();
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

  return { isSaving, addTransaction, updateTransaction, getTransaction };
}
