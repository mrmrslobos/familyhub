// Money utility helpers
export function formatCurrency(amountCents: number, currency = 'AUD'): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
  }).format(amountCents / 100);
}