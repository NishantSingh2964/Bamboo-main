export function rupeesToPaise(value: string): number | null {
  if (!value.trim()) return null;
  const amount = Number(value);
  const paise = Math.round(amount * 100);
  return Number.isFinite(amount) && Number.isSafeInteger(paise) && paise >= 0
    ? paise
    : null;
}

export function getDiscountPercent(mrpInPaise: number | null, sellingPriceInPaise: number | null): number | null {
  if (
    mrpInPaise === null
    || sellingPriceInPaise === null
    || mrpInPaise <= 0
    || mrpInPaise <= sellingPriceInPaise
  ) {
    return null;
  }
  return Math.round(((mrpInPaise - sellingPriceInPaise) / mrpInPaise) * 100);
}
