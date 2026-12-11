// عميل HTTP لخادم نَسَق: عنوان واحد، جلسة + رمز CSRF للطلبات التي تغيّر البيانات، مهلة، ورسائل عربية.
// تطبيق الجوال لا يرسل Origin، فيعتمد الخادم على رمز CSRF (راجع docs/API.md).
import { ApiError, NETWORK_MESSAGE } from './errors';
import type { CatalogApi, CartLine, Category, ListParams, ProductDetail, ProductPage, Quote, StoreSettings } from './types';
import { getLang, tNow } from '../i18n/lang';

type Fetch = typeof fetch;

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const pairs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v === true ? '1' : String(v))}`);
  return pairs.length ? `?${pairs.join('&')}` : '';
}

export function createHttpApi(baseUrl: string, { fetchImpl = fetch as Fetch, timeoutMs = 15000 } = {}): CatalogApi {
  const base = baseUrl.replace(/\/+$/, '');
  let csrf: string | null = null;
  const settingsCache: Partial<Record<string, StoreSettings>> = {}; // لكل لغة نسختها

  async function request<T>(path: string, init: { method?: string; body?: unknown; headers?: Record<string, string> } = {}, retried = false): Promise<T> {
    const method = init.method ?? 'GET';
    // لغة الواجهة: الخادم يعيد المحتوى ورسائل الأخطاء بها
    const headers: Record<string, string> = { Accept: 'application/json', 'Accept-Language': getLang(), ...init.headers };
    if (init.body !== undefined) headers['Content-Type'] = 'application/json';
    if (method !== 'GET') {
      if (!csrf) await session();
      headers['X-CSRF-Token'] = csrf ?? '';
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetchImpl(base + path, { method, headers, body: init.body === undefined ? undefined : JSON.stringify(init.body), credentials: 'include', signal: ctrl.signal });
    } catch {
      throw new ApiError(tNow(NETWORK_MESSAGE), 0);
    } finally {
      clearTimeout(timer);
    }
    const isJson = res.headers.get('content-type')?.includes('json');
    const data = isJson ? await res.json() : null;
    if (!res.ok) {
      if (data?.code === 'CSRF' && !retried) { csrf = null; return request<T>(path, init, true); }
      throw new ApiError(data?.error ?? tNow('حدث خطأ. حاول مرة أخرى.'), res.status, data?.code);
    }
    return data as T;
  }

  async function session() {
    const s = await request<{ csrf: string; settings: { store: StoreSettings; fx?: StoreSettings['fx'] } }>('/api/session');
    csrf = s.csrf;
    settingsCache[getLang()] = { ...s.settings.store, fx: s.settings.fx }; // أسعار الصرف من الخادم مع إعدادات المتجر
    return s;
  }

  return {
    mode: 'live',
    async settings() { return settingsCache[getLang()] ?? (await session(), settingsCache[getLang()] as StoreSettings); },
    categories: () => request<Category[]>('/api/categories'),
    products: (p: ListParams) => request<ProductPage>(`/api/products${buildQuery({ category: p.category, q: p.q?.trim(), sort: p.sort, featured: p.featured, page: p.page ?? 1, limit: p.limit ?? 12 })}`),
    product: (slug: string) => request<ProductDetail>(`/api/products/${encodeURIComponent(slug)}`),
    quote: (items: CartLine[]) => request<Quote>('/api/cart/quote', { method: 'POST', body: { items } }),
    // مسارات /media و/brand الداخلية فقط، بلا .. (لا روابط خارجية ولا صعود في المجلدات)
    imageUrl: (path) => (path && /^\/(media|brand)\/[A-Za-z0-9/_.-]+$/.test(path) && !path.includes('..') ? base + path : null),
  };
}
