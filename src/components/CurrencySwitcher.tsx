// مبدّل عملة العرض: ₺ $ ر.س — محفوظ على الجهاز، والتحويل بأسعار الخادم نفسها.
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { useSettings } from '../hooks/queries';
import { useCurrency } from '../state/currency';
import { colors, radius, space } from '../theme';
import { useI18n } from '../i18n';

/** compact: زر صغير بالرمز يبدّل بين العملات (للترويسة). وإلا صف خيارات مع ملاحظة. */
export function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { data } = useSettings();
  const { code, setCode } = useCurrency();
  const list = data?.fx?.enabled ? data.fx.currencies : [];
  if (list.length < 2) return null;
  const current = list.find((c) => c.code === code) ?? list[0];
  if (compact) {
    const next = list[(list.indexOf(current) + 1) % list.length];
    return (
      <Pressable onPress={() => setCode(next.code)} accessibilityRole="button" accessibilityLabel={t('عملة العرض: {cur}. اضغط للتبديل إلى {next}', { cur: current.name, next: next.name })} hitSlop={10} style={styles.pill}>
        <AppText style={styles.pillTxt}>{current.label}</AppText>
      </Pressable>
    );
  }
  return (
    <View style={{ gap: space.sm }}>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('عملة العرض')}>
        {list.map((c) => {
          const on = c.code === current.code;
          return (
            <Pressable key={c.code} onPress={() => setCode(c.code)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={c.name} style={[styles.chip, on && styles.chipOn]}>
              <AppText style={[styles.sym, on && styles.on]}>{c.label}</AppText>
              <AppText variant="small" style={on ? styles.on : undefined}>{c.name}</AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="small">{t('الأسعار بغير الليرة تقريبية، والطلب يُحاسَب ويُدفع بالليرة التركية.')}</AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  pill: { minWidth: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tint },
  pillTxt: { fontSize: 17, fontWeight: '800', color: colors.ink },
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.paper },
  chipOn: { backgroundColor: colors.charcoal, borderColor: colors.charcoal },
  sym: { fontSize: 16, fontWeight: '800', color: colors.ink },
  on: { color: colors.ivory },
});
