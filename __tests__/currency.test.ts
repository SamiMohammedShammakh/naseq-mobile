// تحويل العملة في التطبيق: نفس المتجهات المشتركة مع الخادم والواجهة.
import vectors from './fixtures/currency-vectors.json';
import { convertMinor, defaultCurrency } from '../src/utils/currency';
import { formatPrice } from '../src/utils/money';

describe('convertMinor (مطابق للخادم)', () => {
  test.each(vectors.cases.map((c) => [c.name, c.minor_try, c.rate, c.expected] as const))('%s', (_n, minor, rate, expected) => {
    expect(convertMinor(minor, rate)).toBe(expected);
  });
  test('يرفض الأعداد العشرية والأسعار غير الموجبة', () => {
    expect(() => convertMinor(10.5, 42500000)).toThrow();
    expect(() => convertMinor(100, 0)).toThrow();
  });
  test('العرض بالدولار من سعر الخادم', () => {
    expect(formatPrice(convertMinor(329900, 42500000), { currency: 'USD', label: '$' }).replace(/[⁦⁩]/g, '')).toBe('77.62 $');
  });
});

describe('العملة الافتراضية حسب منطقة الجهاز', () => {
  test('السعودية ← ريال، أمريكا ← دولار، غير ذلك ← ليرة', () => {
    expect(defaultCurrency('SA')).toBe('SAR');
    expect(defaultCurrency('us')).toBe('USD');
    expect(defaultCurrency('TR')).toBe('TRY');
    expect(defaultCurrency(null)).toBe('TRY');
  });
});
