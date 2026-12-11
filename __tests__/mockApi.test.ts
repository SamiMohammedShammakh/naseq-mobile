import { createMockApi, type MockData } from '../src/api/mock/mockApi';
const data = require('../src/api/mock/data.json') as MockData;

const api = createMockApi(data, { '/media/x.webp': 1 }, { latencyMs: 0 });

describe('البيانات التجريبية المحلية', () => {
  test('اللقطة مكتملة: 3 أقسام، 7 منتجات على الأقل، و25 متغيرًا على الأقل', () => {
    expect(data.categories.map((c) => c.slug)).toEqual(['clothing', 'shoes', 'accessories']);
    expect(data.products.length).toBeGreaterThanOrEqual(7);
    expect(data.products.flatMap((p) => p.variants).length).toBeGreaterThanOrEqual(25);
    for (const p of data.products) for (const m of p.media) expect(m.url_sm).toMatch(/^\/media\//);
  });
  test('ترقيم وفلترة بالقسم', async () => {
    const p1 = await api.products({ category: 'shoes', limit: 4, page: 1 });
    const p2 = await api.products({ category: 'shoes', limit: 4, page: 2 });
    expect(p1.items.every((p) => p.category === 'shoes')).toBe(true);
    expect(p1.total).toBe(data.products.filter((p) => p.category === 'shoes').length);
    expect(p1.pages).toBe(Math.ceil(p1.total / 4));
    expect(p2.items.find((x) => p1.items.some((y) => y.id === x.id))).toBeUndefined();
    expect((p1.items[0] as object)).not.toHaveProperty('variants');
  });
  test('ترتيب بالسعر وبحث ومميزة', async () => {
    const asc = (await api.products({ sort: 'price_asc', limit: 48 })).items.map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const word = data.products[0].name.split(' ')[0];
    const found = await api.products({ q: word, limit: 48 });
    expect(found.items.length).toBeGreaterThan(0);
    expect(found.items.every((p) => p.name.includes(word) || p.subtitle.includes(word))).toBe(true);
    expect((await api.products({ q: 'لا-يوجد-شيء' })).total).toBe(0);
    expect((await api.products({ featured: true, limit: 48 })).items.every((p) => p.featured)).toBe(true);
    await expect(api.products({ limit: 100 })).rejects.toMatchObject({ status: 400 });
  });
  test('تفاصيل منتج وغير موجود', async () => {
    const slug = data.products[0].slug;
    expect((await api.product(slug)).variants.length).toBeGreaterThan(0);
    await expect(api.product('nope')).rejects.toMatchObject({ status: 404 });
  });
  test('التسعير يحترم المخزون وسعر اللون', async () => {
    const p = data.products.find((x) => x.variants.some((v) => v.stock >= 2))!;
    const v = p.variants.find((x) => x.stock >= 2)!;
    const unit = p.colors.find((c) => c.id === v.color_id)?.price ?? p.price;
    const q = await api.quote([{ variant_id: v.id, qty: 2 }]);
    expect(q.subtotal).toBe(unit * 2);
    expect(q.total).toBe(q.subtotal + q.shipping);
    const out = p.variants.find((x) => x.stock === 0) ?? data.products.flatMap((x) => x.variants).find((x) => x.stock === 0)!;
    const q2 = await api.quote([{ variant_id: out.id, qty: 1 }]);
    expect(q2.lines[0].unavailable).toBe(true);
    expect(q2.subtotal).toBe(0);
    expect((await api.quote([{ variant_id: 999999, qty: 1 }])).lines[0]).toMatchObject({ unavailable: true, available: 0 });
  });
  test('الصور المضمّنة', () => {
    expect(api.imageUrl('/media/x.webp')).toBe(1);
    expect(api.imageUrl('/media/other.webp')).toBeNull();
  });
});
