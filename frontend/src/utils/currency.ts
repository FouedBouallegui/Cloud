export function formatTnd(value: number | string) {
  const amount = Number(value) || 0;
  return `${amount.toLocaleString('fr-TN', { maximumFractionDigits: 3 })} TND`;
}
