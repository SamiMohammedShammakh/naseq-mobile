// مزوّد اللغة: يحفظ الاختيار على الجهاز، والافتراضي لغة الجهاز (عربي/تركي/إنجليزي، وإلا العربية).
// تغيير اللغة يعيد جلب البيانات (المحتوى من الخادم بلغة الواجهة) ويقلب الاتجاه فورًا بلا إعادة تشغيل.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { LANGS, isLang, setLangState, translate, type Lang } from './lang';

export { LANGS, type Lang } from './lang';
export const LANG_KEY = 'naseq_lang';

function deviceLang(): Lang {
  try { const c = getLocales()?.[0]?.languageCode; return isLang(c) ? c : 'ar'; } catch { return 'ar'; }
}

interface Ctx { lang: Lang; rtl: boolean; setLang: (l: Lang) => void; t: (ar: string, vars?: Record<string, string | number>) => string }
const initial = deviceLang();
setLangState(initial);
const I18nCtx = createContext<Ctx>({ lang: initial, rtl: initial === 'ar', setLang: () => {}, t: (ar, v) => translate(initial, ar, v) });

export function I18nProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [lang, setState] = useState<Lang>(initial);
  useEffect(() => { AsyncStorage.getItem(LANG_KEY).then((v) => { if (isLang(v) && v !== lang) { setLangState(v); setState(v); } }).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const setLang = useCallback((l: Lang) => {
    setLangState(l); setState(l);
    AsyncStorage.setItem(LANG_KEY, l).catch(() => {});
    qc.invalidateQueries(); // مفاتيح الاستعلام تتضمن اللغة؛ هذا يحدّث الباقي (الإعدادات…)
  }, [qc]);
  const value = useMemo<Ctx>(() => ({ lang, rtl: LANGS.find((x) => x.code === lang)!.rtl, setLang, t: (ar, v) => translate(lang, ar, v) }), [lang, setLang]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}
export const useI18n = () => useContext(I18nCtx);
