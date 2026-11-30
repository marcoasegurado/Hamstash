/** Money formatting rules from AGENTS.md: full ₱1,250.00, compact ₱2,000. */

const fullFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

const compactFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Full form used everywhere except the Home summary cards: ₱1,250.00 */
export function formatCurrency(amount: number): string {
  return fullFormatter.format(amount);
}

/** Whole-peso form for the Home Income / Expenses cards: ₱2,000 */
export function formatCurrencyCompact(amount: number): string {
  return compactFormatter.format(amount);
}
