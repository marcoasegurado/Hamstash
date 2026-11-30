import { roundMoney } from './allowance';
import type { Transaction, TransactionType } from '@/types/models';

/** History filter pills: all transactions, expenses only, or income only. */
export type HistoryFilter = 'all' | TransactionType;

export type TransactionGroup = {
  /** `YYYY-MM-DD` */
  date: string;
  /** Income minus expenses for that day. */
  total: number;
  transactions: Transaction[];
};

export function filterTransactions(
  transactions: Transaction[],
  filter: HistoryFilter,
): Transaction[] {
  return filter === 'all'
    ? transactions
    : transactions.filter((transaction) => transaction.type === filter);
}

/** Groups by day, newest first, and totals each day (income − expenses). */
export function groupTransactionsByDay(transactions: Transaction[]): TransactionGroup[] {
  const groups = new Map<string, TransactionGroup>();

  for (const transaction of transactions) {
    const group = groups.get(transaction.date) ?? {
      date: transaction.date,
      total: 0,
      transactions: [],
    };

    group.transactions.push(transaction);
    group.total += transaction.type === 'income' ? transaction.amount : -transaction.amount;
    groups.set(transaction.date, group);
  }

  return [...groups.values()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((group) => ({ ...group, total: roundMoney(group.total) }));
}
