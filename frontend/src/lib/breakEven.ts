/** Spec v17.3.34 — processing break-even calculator (UI only, no persistence). */

export function remainingUncleanBalanceKg(returnKg: number, reprocessKg: number): number {
  return Math.max(0, returnKg - reprocessKg);
}

export function breakEvenCostPerKg(
  inputAmountTotal: number,
  rejectionAmountTotal: number,
  salableOutputKg: number
): number | null {
  if (!(salableOutputKg > 0)) return null;
  return (inputAmountTotal - rejectionAmountTotal) / salableOutputKg;
}
