import { useCallback, useState } from 'react';

import { isValidDateOnly, roundMoney } from '@/lib/allowance';
import { supabase } from '@/lib/supabase';
import type { Transaction, TransactionType } from '@/types/models';

import { useAuth } from './use-auth';

export type AddTransactionInput = {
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
  addTransaction: (input: AddTransactionInput) => Promise<TransactionResult>;
};

const SAVE_ERROR = 'Could not save the transaction. Check your connection and try again.';

export function useTransactions(): UseTransactionsResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [isSaving, setIsSaving] = useState(false);

  const addTransaction = useCallback(
    async (input: AddTransactionInput): Promise<TransactionResult> => {
      if (!userId) {
        return { error: 'You need to be logged in to add a transaction.' };
      }
      if (!Number.isFinite(input.amount) || input.amount <= 0) {
        return { error: 'Enter an amount greater than zero.' };
      }
      if (!isValidDateOnly(input.date)) {
        return { error: 'Pick a valid date.' };
      }
      if (input.type === 'expense' && !input.categoryId) {
        return { error: 'Pick a category for this expense.' };
      }

      setIsSaving(true);

      try {
        const { data, error } = await supabase
          .from('transactions')
          .insert({
            user_id: userId,
            type: input.type,
            amount: roundMoney(input.amount),
            category_id: input.categoryId,
            date: input.date,
            note: input.note?.trim() ? input.note.trim() : null,
          })
          .select('*')
          .single();

        if (error) {
          console.warn('Saving the transaction failed:', error.message);
          return { error: SAVE_ERROR };
        }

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

  return { isSaving, addTransaction };
}
