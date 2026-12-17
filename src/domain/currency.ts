/**
 * Single source of truth for integer-cent USD formatting.
 * Examples:
 * - 0 -> "$0"
 * - 3400 -> "$34"
 * - 1450 -> "$14.50"
 * - -500 -> "-$5"
 */
export function formatUsdCents(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  const sign = safeCents < 0 ? '-' : '';
  const absCents = Math.abs(safeCents);
  const dollars = Math.floor(absCents / 100);
  const remainder = absCents % 100;

  if (remainder === 0) {
    return `${sign}$${dollars}`;
  }

  return `${sign}$${dollars}.${String(remainder).padStart(2, '0')}`;
}
