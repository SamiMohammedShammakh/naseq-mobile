import { Pressable, View, StyleSheet } from 'react-native';
import type { Color } from '../api';
import { colors } from '../theme';
import { useI18n } from '../i18n';

/** دوائر الألوان؛ اللون النافد مشطوب بخط مائل لكنه قابل للاختيار لعرض صوره */
export function ColorSwatches({ items, selected, onSelect, size = 30 }: { items: Color[]; selected?: number; onSelect?: (id: number) => void; size?: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('اللون')}>
      {items.map((c) => {
        const on = c.id === selected;
        const dot = <View style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor: c.hex }]}>{!c.in_stock ? <View style={[styles.strike, { width: size * 1.2 }]} /> : null}</View>;
        if (!onSelect) return <View key={c.id} accessible accessibilityLabel={c.name}>{dot}</View>;
        return (
          <Pressable key={c.id} onPress={() => onSelect(c.id)} hitSlop={6} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={c.in_stock ? c.name : t('{name}، نفد', { name: c.name })} style={[styles.ring, on && styles.ringOn]}>
            {dot}
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ring: { padding: 3, borderRadius: 999, borderWidth: 2, borderColor: 'transparent' },
  ringOn: { borderColor: colors.charcoal },
  dot: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(25,25,24,.25)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  strike: { height: 2, backgroundColor: colors.charcoal, transform: [{ rotate: '-45deg' }] },
});
