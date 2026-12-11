import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { colors, radius, space } from '../theme';
import { useI18n } from '../i18n';

export function Loading({ label }: { label?: string }) {
  const { t } = useI18n();
  label = label ?? t('جارٍ التحميل…');
  return <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label}><ActivityIndicator color={colors.charcoal} size="large" /><AppText variant="small">{label}</AppText></View>;
}

/** هيكل تحميل بنفس أبعاد البطاقات لمنع قفز التخطيط */
export function SkeletonGrid({ count = 4 }: { count?: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.grid} accessibilityLabel={t('جارٍ التحميل')}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.cell}>
          <View style={[styles.sk, { aspectRatio: 4 / 5 }]} />
          <View style={[styles.sk, { height: 14, width: '70%', marginTop: 10 }]} />
          <View style={[styles.sk, { height: 12, width: '40%', marginTop: 6 }]} />
        </View>
      ))}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.center} accessibilityRole="alert">
      <AppText variant="h2">{t('تعذّر التحميل')}</AppText>
      <AppText variant="small" style={styles.msg}>{message}</AppText>
      {onRetry ? <Button title={t('إعادة المحاولة')} onPress={onRetry} variant="ghost" /> : null}
    </View>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: { title: string; onPress: () => void } }) {
  return (
    <View style={styles.center}>
      <AppText variant="h2">{title}</AppText>
      {hint ? <AppText variant="small" style={styles.msg}>{hint}</AppText> : null}
      {action ? <Button title={action.title} onPress={action.onPress} variant="ghost" /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.md, minHeight: 280 },
  msg: { textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, padding: space.lg },
  cell: { width: '47%' },
  sk: { backgroundColor: colors.tint, borderRadius: radius.sm },
});
