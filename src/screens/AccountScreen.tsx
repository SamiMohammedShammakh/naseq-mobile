import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { CurrencySwitcher } from '../components/CurrencySwitcher';
import { useSettings } from '../hooks/queries';
import { useCart } from '../state/cart';
import { api } from '../api';
import { API_URL, USE_MOCK } from '../config';
import { colors, radius, space } from '../theme';
import { useI18n } from '../i18n';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

/** شاشة حساب بسيطة: الدخول برمز البريد وتتبع الطلبات متاحان في المتجر على الويب بنفس الحساب. */
export function AccountScreen() {
  const { data: store } = useSettings();
  const { count } = useCart();
  const { t, lang } = useI18n();
  return (
    <ScrollView contentContainerStyle={styles.content} style={{ backgroundColor: colors.ivory }}>
      <View style={styles.card}>
        <AppText variant="h2">{t('مرحبًا بك في {name}', { name: (lang === 'ar' ? store?.name : store?.name_en) ?? 'NASEQ' })}</AppText>
        <AppText variant="body">{t('الدخول برمز يصل إلى بريدك، ومتابعة طلباتك، متاحان في المتجر بنفس الحساب.')}</AppText>
        <Button title={t('الدخول إلى حسابي')} disabled={USE_MOCK} onPress={() => Linking.openURL(`${API_URL}/login`)} />
      </View>
      <View style={styles.card}>
        <AppText variant="h3">{t('اللغة')}</AppText>
        <LanguageSwitcher />
      </View>
      <View style={styles.card}>
        <AppText variant="h3">{t('عملة العرض')}</AppText>
        <CurrencySwitcher />
      </View>
      <View style={styles.card}>
        <AppText variant="h3">{t('معلومات التطبيق')}</AppText>
        <Info k={t('مصدر البيانات')} v={api.mode === 'mock' ? t('بيانات تجريبية محلية (بلا خادم)') : API_URL} />
        <Info k={t('العملة')} v={store?.currency ?? '—'} />
        <Info k={t('قطع في السلة')} v={String(count)} />
        <Info k={t('الإصدار')} v="1.0.0" />
      </View>
    </ScrollView>
  );
}
const Info = ({ k, v }: { k: string; v: string }) => (
  <View style={styles.row}><AppText variant="small">{k}</AppText><AppText variant="label" style={{ flexShrink: 1 }} numberOfLines={1}>{v}</AppText></View>
);
const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg },
  card: { backgroundColor: colors.paper, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
});
