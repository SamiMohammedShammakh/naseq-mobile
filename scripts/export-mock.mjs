// يولّد بيانات «الوضع التجريبي المحلي» من خادم نَسَق يعمل (نسخة العرض):
//   src/api/mock/data.json      الأقسام + تفاصيل كل منتج منشور + إعدادات المتجر
//   assets/mock/*.webp          صور «القطعة وحدها» و«على العارض» الصغيرة من نسخة العرض
//   src/api/mock/images.ts      ربط مسار الصورة بملف مضمّن (require) ليعمل بلا شبكة
// الاستخدام: API=http://127.0.0.1:3000 node scripts/export-mock.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = (process.env.API || 'http://127.0.0.1:3000').replace(/\/$/, '');
const get = async (p) => { const r = await fetch(API + p); if (!r.ok) throw new Error(`${p} → ${r.status}`); return r.json(); };

const session = await get('/api/session');
const categories = await get('/api/categories');
const list = await get('/api/products?limit=48');
const products = [];
for (const it of list.items) products.push(await get(`/api/products/${it.slug}`));

const imgDir = path.join(ROOT, 'assets/mock');
fs.rmSync(imgDir, { recursive: true, force: true });
fs.mkdirSync(imgDir, { recursive: true });
const images = new Map();
for (const p of products) {
  // نُبقي صور «وحدها» و«على العارض» الصغيرة فقط لتصغير حجم التطبيق
  p.media = p.media.filter((m) => m.role === 'alone' || m.role === 'model');
  for (const m of p.media) {
    const file = path.basename(m.url_sm);
    if (!images.has(m.url_sm)) {
      const r = await fetch(API + m.url_sm);
      fs.writeFileSync(path.join(imgDir, file), Buffer.from(await r.arrayBuffer()));
      images.set(m.url_sm, file);
    }
    m.url_lg = m.url_sm; // في الوضع التجريبي: نفس الصورة الصغيرة
    m.url_avif = null;
  }
  if (p.image) { p.image.url_lg = p.image.url_sm; p.image.url_avif = null; }
  p.model3d_url = null; p.has3d = false;
}
const { store, contact } = session.settings;
const data = { generated_at: new Date().toISOString(), source: 'NASEQ demo seed', settings: { store, contact, shipping: session.settings.shipping }, categories, products };
fs.writeFileSync(path.join(ROOT, 'src/api/mock/data.json'), JSON.stringify(data, null, 1));
fs.writeFileSync(path.join(ROOT, 'src/api/mock/images.ts'), `// مولَّد بواسطة scripts/export-mock.mjs — لا تعدّله يدويًا.
/* eslint-disable */
export const MOCK_IMAGES: Record<string, number> = {
${[...images].map(([url, file]) => `  ${JSON.stringify(url)}: require('../../../assets/mock/${file}'),`).join('\n')}
};
`);
const kb = [...images.values()].reduce((s, f) => s + fs.statSync(path.join(imgDir, f)).size, 0) / 1024;
console.log(`✓ ${products.length} منتجًا، ${categories.length} أقسام، ${images.size} صورة (${kb.toFixed(0)} KB)`);
