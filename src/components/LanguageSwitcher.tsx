// اختيار لغة التطبيق: العربية · Türkçe · English (يُحفظ على الجهاز ويُطبَّق فورًا)
import { StyleSheet, View } from 'react-native';
import { Chip } from './Chip';
import { LANGS, useI18n } from '../i18n';
import { space } from '../theme';

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('اللغة')}>
      {LANGS.map((l) => <Chip key={l.code} label={l.label} active={l.code === lang} onPress={() => setLang(l.code)} />)}
    </View>
  );
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm } });
