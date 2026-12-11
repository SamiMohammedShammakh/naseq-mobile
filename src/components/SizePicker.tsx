import { Pressable, View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, fonts, radius } from '../theme';
import { useI18n } from '../i18n';

export interface SizeOption { size: string; available: boolean }
/** المقاس غير المتاح للون المختار مشطوب ومعطّل */
export function SizePicker({ options, selected, onSelect }: { options: SizeOption[]; selected?: string; onSelect: (s: string) => void }) {
  const { t } = useI18n();
  const label = (s: string) => (s === 'مقاس واحد' ? t('مقاس واحد') : s);
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('المقاس')}>
      {options.map(({ size, available }) => {
        const on = size === selected;
        return (
          <Pressable key={size} disabled={!available} onPress={() => onSelect(size)} accessibilityRole="radio" accessibilityState={{ selected: on, disabled: !available }} accessibilityLabel={available ? t('مقاس {size}', { size: label(size) }) : t('مقاس {size}، غير متاح', { size: label(size) })} style={[styles.chip, on && styles.on, !available && styles.off]}>
            <AppText style={[styles.txt, on && styles.txtOn, !available && styles.txtOff]}>{size}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minWidth: 48, height: 44, paddingHorizontal: 12, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  on: { borderColor: colors.charcoal, backgroundColor: colors.charcoal },
  off: { backgroundColor: 'transparent', borderStyle: 'dashed' },
  txt: { fontFamily: fonts.bodyBold, fontSize: 14 },
  txtOn: { color: colors.ivory },
  txtOff: { color: colors.muted, textDecorationLine: 'line-through' },
});
