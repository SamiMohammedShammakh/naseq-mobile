// تنسيق الأسعار: المبالغ من الخادم أعداد صحيحة بالوحدة الصغرى (39900 = 399.00).
// أرقام لاتينية (كما في المتجر)، وبلا كسور إذا كانت القيمة صحيحة. لا حسابات بالأعداد العشرية: القسمة للعرض فقط.
export interface MoneyOptions { currency?: string; label?: string; minorUnits?: number }

const DEFAULT_LABELS: Record<string, string> = { SAR: 'ر.س', TRY: '₺', AED: 'د.إ', USD: '$', EUR: '€' };

// فواصل حسب العملة: الليرة التركية 6.499,90 — وغيرها 6,499.90
const SEPARATORS: Record<string, [string, string]> = { TRY: ['.', ','] };

export function formatAmount(minor: number, minorUnits = 2, currency?: string): string {
  const [thou, dec] = (currency && SEPARATORS[currency]) || [',', '.'];
  if (!Number.isFinite(minor)) return '—';
  const negative = minor < 0;
  const abs = Math.abs(Math.round(minor));
  const factor = 10 ** minorUnits;
  const whole = Math.floor(abs / factor);
  const frac = abs % factor;
  const wholeTxt = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, thou);
  const txt = frac && minorUnits ? `${wholeTxt}${dec}${String(frac).padStart(minorUnits, '0')}` : wholeTxt;
  return negative ? `-${txt}` : txt;
}

/** «399 ₺» (الليرة افتراضيًا). يُعزل الرقم بعلامات اتجاه LTR حتى لا ينقلب مع النص العربي. */
export function formatPrice(minor: number, { currency = 'TRY', label, minorUnits = 2 }: MoneyOptions = {}): string {
  const sym = label || DEFAULT_LABELS[currency] || currency;
  return `⁦${formatAmount(minor, minorUnits, currency)}⁩ ${sym}`;
}

/** نسبة الخصم المقرّبة لأقرب عدد صحيح، أو null */
export function discountPercent(price: number, compare: number | null | undefined): number | null {
  if (!compare || compare <= price || price < 0) return null;
  return Math.round(((compare - price) * 100) / compare);
}
