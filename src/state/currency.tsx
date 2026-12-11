// عملة العرض: محفوظة على الجهاز (AsyncStorage)، والافتراضي حسب منطقة الجهاز، وإلا الليرة.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defaultCurrency } from '../utils/currency';

export const CURRENCY_KEY = 'naseq_currency';
interface Ctx { code: string; setCode: (c: string) => void }
const CurrencyCtx = createContext<Ctx>({ code: 'TRY', setCode: () => {} });

export function CurrencyProvider({ children }: { children: ReactNode }) {
  // جهاز باللغة التركية: الليرة دائمًا، وإلا حسب منطقة الجهاز
  const [code, setState] = useState<string>(() => { try { const l = getLocales()?.[0]; return l?.languageCode === 'tr' ? 'TRY' : defaultCurrency(l?.regionCode); } catch { return 'TRY'; } });
  useEffect(() => { AsyncStorage.getItem(CURRENCY_KEY).then((v) => { if (v) setState(v); }).catch(() => {}); }, []);
  const setCode = useCallback((c: string) => { setState(c); AsyncStorage.setItem(CURRENCY_KEY, c).catch(() => {}); }, []);
  const value = useMemo(() => ({ code, setCode }), [code, setCode]);
  return <CurrencyCtx.Provider value={value}>{children}</CurrencyCtx.Provider>;
}
export const useCurrency = () => useContext(CurrencyCtx);
