import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, fonts, radius } from '../theme';

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }} style={[styles.chip, active && styles.on]}>
      <AppText style={[styles.txt, active && styles.txtOn]}>{label}</AppText>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  chip: { height: 38, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, justifyContent: 'center' },
  on: { backgroundColor: colors.charcoal, borderColor: colors.charcoal },
  txt: { fontFamily: fonts.bodyBold, fontSize: 13 },
  txtOn: { color: colors.ivory },
});
