import { Pressable, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { useCart } from '../state/cart';
import { colors } from '../theme';
import { useI18n } from '../i18n';

export function CartButton({ onPress }: { onPress: () => void }) {
  const { t } = useI18n();
  const { count } = useCart();
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('السلة، {n} قطع', { n: count })} style={styles.btn}>
      <Ionicons name="bag-outline" size={24} color={colors.ink} />
      {count ? <View style={styles.badge}><AppText style={styles.badgeTxt}>{count}</AppText></View> : null}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  btn: { padding: 4 },
  badge: { position: 'absolute', top: -2, end: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.burgundy, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeTxt: { color: colors.white, fontSize: 10, lineHeight: 14 },
});
