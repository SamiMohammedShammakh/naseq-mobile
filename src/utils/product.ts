// منطق صفحة المنتج بلا واجهة (قابل للاختبار): المقاسات المتاحة للون، ومعرض الصور، والوصف.
import type { Media, ProductDetail } from '../api/types';

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'مقاس واحد'];
export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a), ib = SIZE_ORDER.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    return Number(a) - Number(b) || a.localeCompare(b);
  });
}

/** كل مقاسات المنتج، والمتاح منها = له مخزون في اللون المختار */
export function sizeOptions(p: Pick<ProductDetail, 'sizes' | 'variants'>, colorId?: number) {
  return sortSizes(p.sizes).map((size) => ({ size, available: p.variants.some((v) => v.color_id === colorId && v.size === size && v.stock > 0) }));
}

/** صور اللون المختار أولًا («وحدها» ثم «على العارض»)، ثم الصور العامة بلا لون */
export function galleryFor(p: Pick<ProductDetail, 'media' | 'image'>, colorId?: number): Media[] {
  const rank = (m: Media) => (m.role === 'alone' ? 0 : m.role === 'model' ? 1 : 2);
  const own = p.media.filter((m) => m.color_id === colorId).sort((a, b) => rank(a) - rank(b));
  const shared = p.media.filter((m) => m.color_id == null);
  const list = [...own, ...shared];
  return list.length ? list : p.image ? [p.image] : [];
}

/** الوصف: فقرات مفصولة بسطر فارغ، وإزالة علامات **الغامق** للعرض النصي */
export const plainText = (s: string): string[] => (s || '').split(/\n{2,}/).map((x) => x.replace(/\*\*(.+?)\*\*/g, '$1').trim()).filter(Boolean);
