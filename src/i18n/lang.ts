// اللغة الحالية للتطبيق (العربية · Türkçe · English) — حالة على مستوى الوحدة، يقرؤها عميل الخادم والبيانات التجريبية،
// ويحدّثها I18nProvider. النص العربي في الشيفرة هو مفتاح الترجمة نفسه (كما في الواجهة والخادم).
import { UI } from './dict';

export type Lang = 'ar' | 'tr' | 'en';
export const LANGS: { code: Lang; label: string; short: string; rtl: boolean }[] = [
  { code: 'ar', label: 'العربية', short: 'ع', rtl: true },
  { code: 'tr', label: 'Türkçe', short: 'TR', rtl: false },
  { code: 'en', label: 'English', short: 'EN', rtl: false },
];
export const isLang = (x: unknown): x is Lang => x === 'ar' || x === 'tr' || x === 'en';

let current: Lang = 'ar';
export const getLang = (): Lang => current;
export const setLangState = (l: Lang) => { current = l; };

/** ترجمة نص واجهة؛ {name} تُستبدل بالقيم */
export function translate(lang: Lang, ar: string, vars?: Record<string, string | number>): string {
  let s = lang === 'ar' ? ar : UI[ar]?.[lang === 'tr' ? 0 : 1] ?? ar;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
  return s;
}
/** للاستعمال خارج المكوّنات (رسائل أخطاء الشبكة…) */
export const tNow = (ar: string, vars?: Record<string, string | number>) => translate(current, ar, vars);
