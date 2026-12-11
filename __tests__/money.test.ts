import { formatAmount, formatPrice, discountPercent } from '../src/utils/money';

const strip = (s: string) => s.replace(/[⁦⁩]/g, '');

describe('تنسيق الأسعار', () => {
  test('الوحدة الصغرى إلى عرض بلا كسور عند الصحيح', () => {
    expect(formatAmount(39900)).toBe('399');
    expect(formatAmount(459950)).toBe('4,599.50');
    expect(formatAmount(5)).toBe('0.05');
    expect(formatAmount(0)).toBe('0');
    expect(formatAmount(123456789)).toBe('1,234,567.89');
  });
  test('عملات بلا خانات عشرية أو بثلاث', () => {
    expect(formatAmount(1500, 0)).toBe('1,500');
    expect(formatAmount(12345, 3)).toBe('12.345');
  });
  test('قيم غير صالحة وسالبة', () => {
    expect(formatAmount(Number.NaN)).toBe('—');
    expect(formatAmount(-2500)).toBe('-25');
  });
  test('رمز العملة، والرقم معزول باتجاه LTR حتى لا ينقلب في RTL', () => {
    expect(strip(formatPrice(39900))).toBe('399 ₺'); // الافتراضي الليرة التركية
    expect(strip(formatPrice(39900, { currency: 'SAR' }))).toBe('399 ر.س');
    expect(strip(formatPrice(459900, { currency: 'TRY' }))).toBe('4.599 ₺');
    expect(strip(formatPrice(100, { currency: 'XYZ' }))).toBe('1 XYZ');
    expect(strip(formatPrice(100, { label: 'ريال' }))).toBe('1 ريال');
    expect(formatPrice(39900)).toMatch(/^⁦399⁩ /);
  });
  test('نسبة الخصم', () => {
    expect(discountPercent(30000, 40000)).toBe(25);
    expect(discountPercent(40000, 30000)).toBeNull();
    expect(discountPercent(100, null)).toBeNull();
  });
});

describe('الليرة التركية', () => {
  test('فواصل تركية ورمز ₺', () => {
    expect(formatAmount(649900, 2, 'TRY')).toBe('6.499');
    expect(formatAmount(89990, 2, 'TRY')).toBe('899,90');
    expect(formatAmount(12345678, 2, 'TRY')).toBe('123.456,78');
    expect(formatPrice(99980, { currency: 'TRY' })).toBe('⁦999,80⁩ ₺');
  });
});
