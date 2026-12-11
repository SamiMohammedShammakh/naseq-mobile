// ترجمة محتوى البيانات التجريبية (بلا خادم) بنفس قاموس الخادم: مفتاحه النص العربي.
import { CONTENT } from './content';
import type { Lang } from './lang';

export function lx(s: string | null | undefined, lang: Lang): string {
  if (!s || lang === 'ar') return s ?? '';
  const key = s.trim();
  const c = CONTENT[key];
  if (c) return lang === 'tr' ? c[0] : c[1];
  if (key.includes(' — ')) return key.split(' — ').map((x) => lx(x, lang)).join(' — ');
  return s;
}
/** يترجم الحقول النصية المعروفة لمنتج/قسم/سطر سلة دون لمس القيم (المقاسات، المعرّفات…) */
export function localizeProduct<T extends { name: string; subtitle?: string; colors?: { name: string }[]; sizes?: string[]; description?: string; size_guide?: string; media?: { alt?: string }[]; image?: { alt?: string } | null }>(p: T, lang: Lang): T {
  if (lang === 'ar') return p;
  const o: T = { ...p, name: lx(p.name, lang) };
  if (p.subtitle !== undefined) o.subtitle = lx(p.subtitle, lang);
  if (p.description !== undefined) o.description = lx(p.description, lang);
  if (p.size_guide !== undefined) o.size_guide = lx(p.size_guide, lang);
  if (p.colors) o.colors = p.colors.map((c) => ({ ...c, name: lx(c.name, lang) }));
  if (p.media) o.media = p.media.map((m) => ({ ...m, alt: lx(m.alt, lang) }));
  if (p.image) o.image = { ...p.image, alt: lx(p.image.alt, lang) };
  if (p.sizes) (o as T & { size_labels?: Record<string, string> }).size_labels = Object.fromEntries(p.sizes.map((s) => [s, lx(s, lang)]));
  return o;
}
