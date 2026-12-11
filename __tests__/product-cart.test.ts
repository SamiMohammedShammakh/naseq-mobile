jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
import { sizeOptions, galleryFor, plainText, sortSizes } from '../src/utils/product';
import { addItem, setQty, parseCart, MAX_QTY } from '../src/state/cart';
import type { Media } from '../src/api/types';

const m = (id: number, color_id: number | null, role: Media['role']): Media => ({ id, color_id, role, url_lg: `/media/${id}.webp`, url_sm: `/media/${id}.webp`, width: 1000, height: 1250, alt: '', is_primary: 0, illustrative: 1 });

describe('منطق صفحة المنتج', () => {
  test('ترتيب المقاسات', () => {
    expect(sortSizes(['XL', 'S', 'M'])).toEqual(['S', 'M', 'XL']);
    expect(sortSizes(['44', '40', '42'])).toEqual(['40', '42', '44']);
  });
  test('المقاس غير المتاح للون المختار', () => {
    const p = { sizes: ['M', 'S', 'L'], variants: [
      { id: 1, color_id: 1, size: 'S', sku: 'a', stock: 0 },
      { id: 2, color_id: 1, size: 'M', sku: 'b', stock: 3 },
      { id: 3, color_id: 2, size: 'L', sku: 'c', stock: 1 },
    ] };
    expect(sizeOptions(p, 1)).toEqual([{ size: 'S', available: false }, { size: 'M', available: true }, { size: 'L', available: false }]);
    expect(sizeOptions(p, 2).filter((o) => o.available).map((o) => o.size)).toEqual(['L']);
  });
  test('معرض الصور يتبع اللون: وحدها ثم على العارض ثم العامة', () => {
    const media = [m(1, 2, 'model'), m(2, 1, 'alone'), m(3, 2, 'alone'), m(4, null, 'detail')];
    expect(galleryFor({ media, image: null }, 2).map((x) => x.id)).toEqual([3, 1, 4]);
    expect(galleryFor({ media: [], image: m(9, null, 'alone') }, 1).map((x) => x.id)).toEqual([9]);
  });
  test('الوصف بلا علامات تنسيق', () => {
    expect(plainText('قطن **ناعم**\n\nغسيل بارد')).toEqual(['قطن ناعم', 'غسيل بارد']);
  });
});

describe('السلة المحلية', () => {
  const base = { variant_id: 7, slug: 's', name: 'n' };
  test('إضافة ودمج وحد أقصى', () => {
    let c = addItem([], base, 2);
    c = addItem(c, base, 3);
    expect(c).toEqual([{ ...base, qty: 5 }]);
    expect(addItem(c, base, 50)[0].qty).toBe(MAX_QTY);
  });
  test('تعديل الكمية والحذف عند الصفر', () => {
    const c = addItem([], base, 2);
    expect(setQty(c, 7, 4)[0].qty).toBe(4);
    expect(setQty(c, 7, 0)).toEqual([]);
  });
  test('قراءة آمنة لما هو مخزّن على الجهاز', () => {
    expect(parseCart(null)).toEqual([]);
    expect(parseCart('not json')).toEqual([]);
    expect(parseCart(JSON.stringify([{ variant_id: 1, qty: 99, slug: 'a', name: 'b' }, { variant_id: 'x', qty: 1 }, { variant_id: 2, qty: 0 }]))).toEqual([{ variant_id: 1, qty: MAX_QTY, slug: 'a', name: 'b' }]);
  });
});
