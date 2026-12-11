import { Text, type TextProps, type TextStyle, StyleSheet } from 'react-native';
import { type as t } from '../theme';
import { useI18n } from '../i18n';
import { latinFont } from '../i18n/fonts';

type Variant = keyof typeof t;
/** نص بخطوط نَسَق؛ الاتجاه والمحاذاة من لغة التطبيق (العربية من اليمين، التركية والإنجليزية من اليسار) */
export function AppText({ variant = 'body', style, ...rest }: TextProps & { variant?: Variant }) {
  const { rtl } = useI18n();
  const flat = (StyleSheet.flatten([t[variant], style]) || {}) as TextStyle;
  const align = flat.textAlign && flat.textAlign !== 'auto' ? flat.textAlign : rtl ? 'right' : 'left';
  return <Text {...rest} style={[rtl ? flat : latinFont(flat), { writingDirection: rtl ? 'rtl' : 'ltr', textAlign: align }]} />;
}
