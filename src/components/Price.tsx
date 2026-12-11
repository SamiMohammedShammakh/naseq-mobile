import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { usePrice } from '../hooks/queries';
import { discountPercent } from '../utils/money';
import { colors, fonts } from '../theme';
import { useI18n } from '../i18n';

export function Price({ price, compare, size = 'md' }: { price: number; compare?: number | null; size?: 'md' | 'lg' }) {
  const { t } = useI18n();
  const fmt = usePrice();
  const off = discountPercent(price, compare);
  return (
    <View style={styles.row} accessible accessibilityLabel={off ? t('السعر {price}، بدل {old}', { price: fmt(price), old: fmt(compare!) }) : t('السعر {price}', { price: fmt(price) })}>
      <AppText style={[styles.price, size === 'lg' && styles.lg]}>{fmt(price)}</AppText>
      {off ? <AppText style={styles.compare}>{fmt(compare!)}</AppText> : null}
      {off ? <AppText style={styles.off}>-{off}%</AppText> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  price: { fontFamily: fonts.headBold, fontSize: 15, color: colors.ink },
  lg: { fontSize: 22, fontFamily: fonts.head },
  compare: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textDecorationLine: 'line-through' },
  off: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.burgundy },
});
