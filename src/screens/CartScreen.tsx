import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { ScreenProps } from '../navigation/types';
import { api } from '../api';
import { useCart, MAX_QTY } from '../state/cart';
import { useFxActive, usePrice, useQuote } from '../hooks/queries';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { EmptyState, ErrorState, Loading } from '../components/ScreenState';
import { API_URL, USE_MOCK } from '../config';
import { colors, radius, space } from '../theme';
import { useI18n } from '../i18n';

/** سلة محلية تُسعَّر على الخادم. إتمام الطلب يتم في المتجر على الويب (نفس الخادم ونفس التحقق). */
export function CartScreen({ navigation }: ScreenProps<'Cart'>) {
  const { t } = useI18n();
  const { items, update, clear } = useCart();
  const lines = useMemo(() => items.map(({ variant_id, qty }) => ({ variant_id, qty })), [items]);
  const quote = useQuote(lines);
  const fmt = usePrice();
  const official = usePrice({ official: true });
  const fxOn = useFxActive();

  if (!items.length) return <EmptyState title={t('السلة فارغة')} hint={t('أضف قطعًا من المنتجات لتظهر هنا.')} action={{ title: t('تسوّق الآن'), onPress: () => navigation.navigate('Products', undefined) }} />;
  if (quote.isPending) return <Loading label={t('جارٍ حساب السلة…')} />;
  if (quote.isError) return <ErrorState message={(quote.error as Error).message} onRetry={() => quote.refetch()} />;
  const q = quote.data;

  return (
    <FlatList
      style={{ backgroundColor: colors.ivory }}
      contentContainerStyle={styles.content}
      data={q.lines}
      keyExtractor={(l) => String(l.variant_id)}
      renderItem={({ item: l }) => {
        const src = api.imageUrl(l.image);
        const local = items.find((i) => i.variant_id === l.variant_id);
        return (
          <View style={styles.line}>
            <View style={styles.thumb}>{src ? <Image source={src} style={StyleSheet.absoluteFill} contentFit="contain" cachePolicy="memory-disk" /> : null}</View>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="h3" numberOfLines={1}>{l.name ?? local?.name}</AppText>
              <AppText variant="small">{[l.color, l.size_label ?? (l.size === 'مقاس واحد' ? t('مقاس واحد') : l.size)].filter(Boolean).join(' · ')}</AppText>
              {l.unavailable ? <AppText style={{ color: colors.err, fontSize: 13 }}>{t('غير متوفر بالكمية المطلوبة (المتاح {n})', { n: l.available ?? 0 })}</AppText> : <AppText variant="label">{fmt(l.line_total ?? 0)}</AppText>}
              <View style={styles.qty}>
                <Pressable onPress={() => update(l.variant_id, l.qty - 1)} accessibilityLabel={t('إنقاص')} hitSlop={8}><Ionicons name={l.qty > 1 ? 'remove-circle-outline' : 'trash-outline'} size={24} color={colors.ink} /></Pressable>
                <AppText variant="label">{l.qty}</AppText>
                <Pressable disabled={l.qty >= MAX_QTY} onPress={() => update(l.variant_id, l.qty + 1)} accessibilityLabel={t('زيادة')} hitSlop={8}><Ionicons name="add-circle-outline" size={24} color={l.qty >= MAX_QTY ? colors.line : colors.ink} /></Pressable>
              </View>
            </View>
          </View>
        );
      }}
      ListFooterComponent={
        <View style={styles.summary}>
          <Row label={t('المجموع الفرعي')} value={fmt(q.subtotal)} />
          <Row label={t('الشحن (تقديري)')} value={q.shipping ? fmt(q.shipping) : t('مجاني')} />
          <Row label={t('الإجمالي')} value={fmt(q.total)} strong />
          {fxOn ? <Row label={t('يُحاسَب بالليرة التركية')} value={official(q.total)} /> : null}
          {fxOn ? <AppText variant="small">{t('السعر المعروض تقريبي. يُحاسَب طلبك بالليرة التركية:')} {official(q.total)}</AppText> : null}
          <AppText variant="small">{t('الأسعار والمخزون تُحسب على الخادم ويُعاد التحقق منها عند الطلب.')}</AppText>
          <Button title={t('إتمام الطلب في المتجر')} disabled={USE_MOCK} onPress={() => navigation.navigate('Account')} accessibilityHint={USE_MOCK ? t('غير متاح في البيانات التجريبية') : t('يفتح {url}', { url: API_URL })} />
          <Button title={t('إفراغ السلة')} variant="ghost" onPress={clear} />
        </View>
      }
    />
  );
}
function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return <View style={styles.row}><AppText variant={strong ? 'h3' : 'body'}>{label}</AppText><AppText variant={strong ? 'h3' : 'body'}>{value}</AppText></View>;
}
const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.md },
  line: { flexDirection: 'row', gap: space.md, backgroundColor: colors.paper, borderRadius: radius.md, padding: space.sm },
  thumb: { width: 76, aspectRatio: 4 / 5, backgroundColor: colors.tint, borderRadius: radius.sm, overflow: 'hidden' },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  summary: { gap: space.sm, marginTop: space.md, backgroundColor: colors.paper, borderRadius: radius.lg, padding: space.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
