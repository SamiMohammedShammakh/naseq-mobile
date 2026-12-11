import { createHttpApi, buildQuery } from '../src/api/client';
import { ApiError, NETWORK_MESSAGE } from '../src/api/errors';

type Call = { url: string; init: RequestInit };
function fakeFetch(handler: (url: string, init: RequestInit) => { status?: number; body?: unknown; json?: boolean }) {
  const calls: Call[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const r = handler(url, init);
    const status = r.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      headers: { get: (k: string) => (k.toLowerCase() === 'content-type' && r.json !== false ? 'application/json; charset=utf-8' : null) },
      json: async () => r.body,
    } as unknown as Response;
  }) as unknown as typeof fetch;
  return { fn, calls };
}
const SESSION = { csrf: 'tok-1', user: null, settings: { store: { currency: 'SAR', currency_label: 'ر.س', minor_units: 2 } } };

describe('بناء الاستعلام', () => {
  test('يُسقط الفارغ ويرمّز العربية', () => {
    expect(buildQuery({ category: 'shoes', q: 'جاكيت', page: 2, featured: true, x: undefined, y: '', z: false })).toBe('?category=shoes&q=%D8%AC%D8%A7%D9%83%D9%8A%D8%AA&page=2&featured=1');
    expect(buildQuery({})).toBe('');
  });
});

describe('عميل الخادم', () => {
  test('قائمة المنتجات: العنوان والمعاملات والكوكيز', async () => {
    const { fn, calls } = fakeFetch(() => ({ body: { items: [], total: 0, page: 1, pages: 1, limit: 8 } }));
    const api = createHttpApi('https://api.example.com/', { fetchImpl: fn });
    const r = await api.products({ category: 'clothing', sort: 'price_asc', q: '  قميص ', limit: 8 });
    expect(r.total).toBe(0);
    expect(calls[0].url).toBe('https://api.example.com/api/products?category=clothing&q=%D9%82%D9%85%D9%8A%D8%B5&sort=price_asc&page=1&limit=8');
    expect(calls[0].init.method).toBe('GET');
    expect(calls[0].init.credentials).toBe('include');
    expect((calls[0].init.headers as Record<string, string>)['X-CSRF-Token']).toBeUndefined();
  });

  test('الطلبات التي تغيّر البيانات تجلب الجلسة أولًا وترسل رمز CSRF', async () => {
    const { fn, calls } = fakeFetch((url) => (url.endsWith('/api/session') ? { body: SESSION } : { body: { lines: [], subtotal: 0, shipping: 0, total: 0, currency: 'SAR' } }));
    const api = createHttpApi('https://api.example.com', { fetchImpl: fn });
    await api.quote([{ variant_id: 5, qty: 1 }]);
    expect(calls.map((c) => c.url)).toEqual(['https://api.example.com/api/session', 'https://api.example.com/api/cart/quote']);
    const h = calls[1].init.headers as Record<string, string>;
    expect(h['X-CSRF-Token']).toBe('tok-1');
    expect(h['Content-Type']).toBe('application/json');
    expect(JSON.parse(String(calls[1].init.body))).toEqual({ items: [{ variant_id: 5, qty: 1 }] });
  });

  test('رمز CSRF منتهٍ: تجديد الجلسة وإعادة الطلب مرة واحدة', async () => {
    let quotes = 0, sessions = 0;
    const { fn } = fakeFetch((url) => {
      if (url.endsWith('/api/session')) { sessions++; return { body: { ...SESSION, csrf: `tok-${sessions}` } }; }
      quotes++;
      return quotes === 1 ? { status: 403, body: { error: 'انتهت صلاحية الصفحة.', code: 'CSRF' } } : { body: { lines: [], subtotal: 0, shipping: 0, total: 0, currency: 'SAR' } };
    });
    const api = createHttpApi('https://api.example.com', { fetchImpl: fn });
    await expect(api.quote([{ variant_id: 1, qty: 1 }])).resolves.toMatchObject({ total: 0 });
    expect(quotes).toBe(2);
    expect(sessions).toBe(2);
  });

  test('أخطاء الخادم تصل برسالته العربية ورمزه', async () => {
    const { fn } = fakeFetch(() => ({ status: 404, body: { error: 'المنتج غير موجود.' } }));
    const api = createHttpApi('https://api.example.com', { fetchImpl: fn });
    await expect(api.product('x')).rejects.toMatchObject({ name: 'ApiError', status: 404, message: 'المنتج غير موجود.' });
    const { fn: f2 } = fakeFetch(() => ({ status: 429, body: { error: 'عدد المحاولات كبير.', code: 'RATE_LIMIT' } }));
    await expect(createHttpApi('https://a.b', { fetchImpl: f2 }).categories()).rejects.toMatchObject({ status: 429, code: 'RATE_LIMIT' });
    const { fn: f3 } = fakeFetch(() => ({ status: 502, json: false }));
    await expect(createHttpApi('https://a.b', { fetchImpl: f3 }).categories()).rejects.toMatchObject({ status: 502, message: 'حدث خطأ. حاول مرة أخرى.' });
  });

  test('انقطاع الشبكة', async () => {
    const fn = (async () => { throw new TypeError('Network request failed'); }) as unknown as typeof fetch;
    const err = await createHttpApi('https://a.b', { fetchImpl: fn }).categories().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
    expect(err.message).toBe(NETWORK_MESSAGE);
  });

  test('روابط الصور: مسارات /media فقط تُبنى على عنوان الخادم', () => {
    const api = createHttpApi('https://api.example.com', { fetchImpl: fetch });
    expect(api.imageUrl('/media/demo/a-sm.webp')).toBe('https://api.example.com/media/demo/a-sm.webp');
    expect(api.imageUrl('https://evil.example/x.png')).toBeNull();
    expect(api.imageUrl('/media/../secret')).toBeNull();
    expect(api.imageUrl(null)).toBeNull();
  });

  test('الإعدادات من الجلسة', async () => {
    const { fn } = fakeFetch(() => ({ body: SESSION }));
    expect(await createHttpApi('https://a.b', { fetchImpl: fn }).settings()).toMatchObject({ currency: 'SAR' });
  });
});
