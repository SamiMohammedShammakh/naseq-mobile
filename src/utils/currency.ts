// تحويل العرض التقريبي من الليرة (TRY) — نسخة طبق الأصل من server/lib/currency.js (convertMinor)،
// مختبرة بالمتجهات المشتركة نفسها (__tests__/fixtures/currency-vectors.json). المحاسبة والدفع بالليرة دائمًا.
export const BASE = 'TRY';
export const RATE_SCALE = 1_000_000; // سعر الصرف: ميكرو-ليرة لكل وحدة من العملة

export interface FxCurrency { code: string; label: string; name: string; minor: number; rate: number; updated_at?: number; source?: string }
export interface FxSettings { base: string; enabled: boolean; currencies: FxCurrency[] }

export function convertMinor(minorTry: number, ratePerUnit: number, minorUnits = 2): number {
  if (!Number.isSafeInteger(minorTry)) throw new TypeError('المبلغ يجب أن يكون عددًا صحيحًا بالقرش');
  if (!Number.isSafeInteger(ratePerUnit) || ratePerUnit <= 0) throw new TypeError('سعر الصرف غير صالح');
  const neg = minorTry < 0;
  let num = BigInt(Math.abs(minorTry)) * BigInt(RATE_SCALE);
  let den = BigInt(ratePerUnit);
  const shift = minorUnits - 2;
  if (shift > 0) num *= 10n ** BigInt(shift); else if (shift < 0) den *= 10n ** BigInt(-shift);
  const q = (num * 2n + den) / (den * 2n);
  const r = Number(q);
  return neg ? -r : r;
}

/** العملة الافتراضية من منطقة الجهاز: السعودية → SAR، الولايات المتحدة → USD، وإلا الليرة */
export function defaultCurrency(regionCode?: string | null): string {
  const r = (regionCode || '').toUpperCase();
  return r === 'SA' ? 'SAR' : r === 'US' ? 'USD' : BASE;
}
