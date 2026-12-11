// «بيانات تجريبية محلية»: نفس واجهة الخادم لكن من لقطة بيانات العرض المضمّنة (بلا شبكة).
// الفلترة والترتيب والترقيم والتسعير تحاكي سلوك الخادم (server/lib/catalog.js وorders.js).
import { ApiError } from '../errors';
import { getLang, tNow } from '../../i18n/lang';
import { localizeProduct, lx } from '../../i18n/localize';
import type { CatalogApi, CartLine, ListParams, ProductDetail, ProductPage, Quote, QuoteLine, StoreSettings, Category } from '../types';

// أسعار عرض تجريبية للبيانات المحلية (نفس القيم الابتدائية في ترحيل الخادم)
const MOCK_FX = { base: 'TRY', enabled: true, currencies: [
  { code: 'TRY', label: '₺', name: 'الليرة التركية', minor: 2, rate: 1000000 },
  { code: 'USD', label: '$', name: 'الدولار الأمريكي', minor: 2, rate: 50000000 },
  { code: 'SAR', label: 'ر.س', name: 'الريال السعودي', minor: 2, rate: 13333333 },
] };

export interface MockData {
  settings: { store: StoreSettings; fx?: StoreSettings['fx']; shipping?: { zones?: { id: string; fee: number; free_over?: number | null }[] } };
  categories: Category[];
  products: ProductDetail[];
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const summary = ({ description, size_guide, model3d_url, variants, ...rest }: ProductDetail) => rest;

export function createMockApi(data: MockData, images: Record<string, number> = {}, { latencyMs = 250 } = {}): CatalogApi {
  const all = data.products;
  return {
    mode: 'mock',
    async settings() {
      const l = getLang(), fx = data.settings.fx ?? MOCK_FX;
      return { ...data.settings.store, tagline: lx(data.settings.store.tagline, l), fx: { ...fx, currencies: fx.currencies.map((c) => ({ ...c, name: lx(c.name, l), label: lx(c.label, l) })) } };
    },
    async categories() { await wait(latencyMs); const l = getLang(); return data.categories.map((c) => ({ ...c, name: lx(c.name, l) })); },
    async products(p: ListParams): Promise<ProductPage> {
      await wait(latencyMs);
      const limit = p.limit ?? 12;
      const page = p.page ?? 1;
      if (limit < 1 || limit > 48 || page < 1) throw new ApiError(tNow('قيمة غير صالحة.'), 400);
      const q = p.q?.trim();
      // البحث يطابق الاسم العربي أو المترجم
      const l = getLang(), lq = q?.toLocaleLowerCase(l);
      const hit = (s: string) => !!q && (s.includes(q) || lx(s, l).toLocaleLowerCase(l).includes(lq!));
      let rows = all.filter((x) => (!p.category || x.category === p.category) && (!p.featured || x.featured) && (!q || hit(x.name) || hit(x.subtitle)));
      // «الأحدث» = ترتيب الخادم (معرّف تنازلي)، والسعر تصاعدي/تنازلي مع المعرّف لكسر التعادل
      rows = [...rows].sort((a, b) => (p.sort === 'price_asc' ? a.price - b.price || a.id - b.id : p.sort === 'price_desc' ? b.price - a.price || a.id - b.id : b.id - a.id));
      const total = rows.length;
      return { items: rows.slice((page - 1) * limit, page * limit).map(summary).map((x) => localizeProduct(x, l)), total, page, pages: Math.max(1, Math.ceil(total / limit)), limit };
    },
    async product(slug: string) {
      await wait(latencyMs);
      const p = all.find((x) => x.slug === slug);
      if (!p) throw new ApiError(tNow('المنتج غير موجود.'), 404);
      return localizeProduct(p, getLang());
    },
    async quote(items: CartLine[]): Promise<Quote> {
      await wait(latencyMs);
      const lines: QuoteLine[] = items.map(({ variant_id, qty }): QuoteLine => {
        for (const p of all) {
          const v = p.variants.find((x) => x.id === variant_id);
          if (!v) continue;
          const c = p.colors.find((x) => x.id === v.color_id);
          const unit = c?.price ?? p.price;
          const img = p.media.find((m) => m.color_id === v.color_id && m.role === 'alone') ?? p.image;
          const l = getLang();
          const base = { variant_id, qty, name: lx(p.name, l), color: c ? lx(c.name, l) : undefined, size: v.size, size_label: lx(v.size, l), unit_price: unit, line_total: unit * qty, image: img?.url_sm ?? '' };
          return v.stock < qty ? { ...base, unavailable: true, available: v.stock } : base;
        }
        return { variant_id, qty, unavailable: true, available: 0 };
      });
      const subtotal = lines.filter((l) => !l.unavailable).reduce((s, l) => s + (l.line_total ?? 0), 0);
      const zone = data.settings.shipping?.zones?.[0];
      const shipping = !zone || !subtotal ? 0 : zone.free_over && subtotal >= zone.free_over ? 0 : zone.fee;
      return { lines, subtotal, shipping, total: subtotal + shipping, currency: data.settings.store.currency };
    },
    imageUrl: (path) => (path ? images[path] ?? null : null),
  };
}
