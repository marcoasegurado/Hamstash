import type { Database } from './database';

export type Allowance = Database['public']['Tables']['allowances']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];

export type TransactionType = Transaction['type'];
