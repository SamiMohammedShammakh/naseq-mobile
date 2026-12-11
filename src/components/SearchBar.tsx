import { TextInput, View, StyleSheet, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius } from '../theme';
import { useI18n } from '../i18n';
import { latinFont } from '../i18n/fonts';

export function SearchBar({ value, onChangeText, onSubmit, autoFocus }: { value: string; onChangeText: (s: string) => void; onSubmit?: () => void; autoFocus?: boolean }) {
  const { t, rtl } = useI18n();
  return (
    <View style={styles.box}>
      <Ionicons name="search" size={18} color={colors.muted} accessibilityElementsHidden importantForAccessibility="no" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={t('ابحث عن قطعة…')}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        autoFocus={autoFocus}
        maxLength={60}
        accessibilityLabel={t('بحث')}
        style={[rtl ? styles.input : latinFont(StyleSheet.flatten(styles.input) as TextStyle), { textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }]}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.tint, borderRadius: radius.pill, paddingHorizontal: 16, height: 46, gap: 8 },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
});
