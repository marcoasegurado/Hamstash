import type { Database } from './database';

export type Allowance = Database['public']['Tables']['allowances']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];
export type RecurringTransaction =
  Database['public']['Tables']['recurring_transactions']['Row'];

export type TransactionType = Transaction['type'];
export type RecurringFrequency = RecurringTransaction['frequency'];

/**
 * A transaction as shown on screen. `pending` marks a change that is waiting in
 * the offline queue (PLAN.md step 23) and has not reached Supabase yet.
 */
export type DisplayTransaction = Transaction & { pending?: boolean };

/** The Add transaction Repeat field also offers "Never". */
export type RepeatChoice = 'never' | RecurringFrequency;
