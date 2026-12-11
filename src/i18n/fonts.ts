// خطوط العربية (Tajawal وIBM Plex Sans Arabic المضمّنة) لا تحوي ş ğ İ التركية:
// في التركية والإنجليزية نستعمل خط النظام بالوزن نفسه.
import type { TextStyle } from 'react-native';
const WEIGHT: Record<string, TextStyle['fontWeight']> = {
  Tajawal_800ExtraBold: '800', Tajawal_700Bold: '700',
  IBMPlexSansArabic_600SemiBold: '600', IBMPlexSansArabic_500Medium: '500', IBMPlexSansArabic_400Regular: '400',
};
export function latinFont<T extends TextStyle>(s: T): T {
  const w = s.fontFamily ? WEIGHT[s.fontFamily] : undefined;
  return w ? { ...s, fontFamily: undefined, fontWeight: w } : s;
}
