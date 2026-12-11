// طبقة البيانات: TanStack Query فوق api (حقيقي أو تجريبي) مع كاش وإعادة محاولة.
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { api, type CartLine, type CategorySlug, type ListParams, type SortKey } from '../api';
import { formatPrice } from '../utils/money';
import { convertMinor } from '../utils/currency';
import { useCurrency } from '../state/currency';
import { useI18n } from '../i18n';
import type { Lang } from '../i18n/lang';

// اللغة جزء من كل مفتاح: المحتوى يصل مترجمًا، فلكل لغة نسختها في الكاش
export const keys = {
  settings: (l: Lang) => ['settings', l] as const,
  categories: (l: Lang) => ['categories', l] as const,
  products: (l: Lang, p: ListParams) => ['products', l, p] as const,
  product: (l: Lang, slug: string) => ['product', l, slug] as const,
  quote: (l: Lang, items: CartLine[]) => ['quote', l, items] as const,
};

export const useSettings = () => useQuery({ queryKey: keys.settings(useI18n().lang), queryFn: () => api.settings(), staleTime: 30 * 60_000 });
export const useCategories = () => useQuery({ queryKey: keys.categories(useI18n().lang), queryFn: () => api.categories(), staleTime: 10 * 60_000 });
export const useFeatured = () => useQuery({ queryKey: keys.products(useI18n().lang, { featured: true, limit: 8 }), queryFn: () => api.products({ featured: true, limit: 8 }) });
export const useProduct = (slug: string) => useQuery({ queryKey: keys.product(useI18n().lang, slug), queryFn: () => api.product(slug) });

/** قائمة بتمرير لا نهائي: تجلب الصفحة التالية حتى pages */
export function useProductList(params: { category?: CategorySlug; q?: string; sort?: SortKey; limit?: number }) {
  const limit = params.limit ?? 12;
  return useInfiniteQuery({
    queryKey: keys.products(useI18n().lang, { ...params, limit }),
    queryFn: ({ pageParam }) => api.products({ ...params, limit, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  });
}

export function useQuote(items: CartLine[]) {
  return useQuery({ queryKey: keys.quote(useI18n().lang, items), queryFn: () => api.quote(items), enabled: items.length > 0 });
}

/** دالة تنسيق بعملة العرض المختارة: غير الليرة تقريبي (≈) ومحسوب بالدالة المشتركة مع الخادم.
 *  official: true = المبلغ الرسمي بعملة المتجر (المحاسبة والدفع) */
export function usePrice({ official = false }: { official?: boolean } = {}) {
  const { data } = useSettings();
  const { code } = useCurrency();
  const fx = data?.fx;
  const cur = !official && fx?.enabled && code !== fx.base ? fx.currencies.find((c) => c.code === code) : undefined;
  return (minor: number) => (cur
    ? `≈ ${formatPrice(convertMinor(Math.round(minor), cur.rate), { currency: cur.code, label: cur.label, minorUnits: 2 })}`
    : formatPrice(minor, { currency: data?.currency ?? 'TRY', label: data?.currency_label, minorUnits: data?.minor_units ?? 2 }));
}
/** هل العرض الحالي بعملة غير عملة المحاسبة؟ */
export function useFxActive() {
  const { data } = useSettings();
  const { code } = useCurrency();
  return !!(data?.fx?.enabled && code !== data.fx.base && data.fx.currencies.some((c) => c.code === code));
}
