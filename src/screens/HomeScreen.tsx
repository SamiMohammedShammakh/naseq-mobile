import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ScreenProps } from '../navigation/types';
import type { CategorySlug } from '../api';
import { useCategories, useFeatured } from '../hooks/queries';
import { AppText } from '../components/AppText';
import { SearchBar } from '../components/SearchBar';
import { ProductCard } from '../components/ProductCard';
import { CartButton } from '../components/CartButton';
import { CurrencySwitcher } from '../components/CurrencySwitcher';
import { ErrorState, SkeletonGrid } from '../components/ScreenState';
import { USE_MOCK } from '../config';
import { colors, elevation, radius, space } from '../theme';
import { useI18n } from '../i18n';

// ألوان بطاقات الأقسام من هوية نَسَق (مشاهد المتجر: معرض فاتح، رف أحذية داكن، إكسسوارات عنابي)
const CAT_STYLE: Record<CategorySlug, { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap; hint: string }> = {
  clothing: { bg: colors.sand, fg: colors.ink, icon: 'shirt-outline', hint: 'إطلالات كاملة بخامات دافئة' },
  shoes: { bg: colors.charcoal, fg: colors.ivory, icon: 'footsteps-outline', hint: 'كل زوج تحت ضوئه الخاص' },
  accessories: { bg: colors.burgundy, fg: colors.ivory, icon: 'watch-outline', hint: 'جلد طبيعي وتفاصيل مدروسة' },
};

export function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const cats = useCategories();
  const featured = useFeatured();
  const { width } = useWindowDimensions();
  const cardW = Math.min(220, (width - space.lg * 2 - space.md) / 1.6);
  const search = () => q.trim() && navigation.navigate('Products', { q: q.trim(), title: t('بحث: {q}', { q: q.trim() }) });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.top}>
          <View style={styles.brand}>
            <Image source={require('../../assets/brand-mark.png')} style={styles.mark} contentFit="contain" accessibilityIgnoresInvertColors />
            <View>
              <AppText style={styles.brandName}>نَسَق</AppText>
              <AppText style={styles.brandEn}>NASEQ</AppText>
            </View>
          </View>
          <View style={styles.icons}>
            <CurrencySwitcher compact />
            <Ionicons name="person-outline" size={22} color={colors.ink} onPress={() => navigation.navigate('Account')} accessibilityLabel={t('حسابي')} />
            <CartButton onPress={() => navigation.navigate('Cart')} />
          </View>
        </View>
        {USE_MOCK ? <AppText style={styles.ribbon}>{t('بيانات تجريبية — الصور توضيحية')}</AppText> : null}

        <AppText variant="h1" style={styles.hero}>{t('تنسيقك الكامل في مكان واحد.')}</AppText>
        <SearchBar value={q} onChangeText={setQ} onSubmit={search} />

        <AppText variant="h2" style={styles.section}>{t('الأقسام')}</AppText>
        {cats.isError ? <ErrorState message={(cats.error as Error).message} onRetry={() => cats.refetch()} /> : (
          <View style={styles.cats}>
            {(cats.data ?? []).map((c) => {
              const s = CAT_STYLE[c.slug];
              return (
                <Pressable key={c.slug} onPress={() => navigation.navigate('Products', { category: c.slug, title: c.name })} style={({ pressed }) => [styles.cat, { backgroundColor: s.bg }, pressed && { opacity: 0.9 }]} accessibilityRole="button" accessibilityLabel={t('{name}، {n} منتجات', { name: c.name, n: c.products })}>
                  <Ionicons name={s.icon} size={26} color={s.fg} />
                  <AppText style={[styles.catName, { color: s.fg }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{c.name}</AppText>
                  <AppText style={[styles.catHint, { color: s.fg }]} numberOfLines={2}>{t(s.hint)}</AppText>
                  <AppText style={[styles.catCount, { color: s.fg }]}>{c.products === 1 ? t('قطعة واحدة') : t('{n} قطعة', { n: c.products })}</AppText>
                </Pressable>
              );
            })}
            {cats.isPending ? [0, 1, 2].map((i) => <View key={i} style={[styles.cat, { backgroundColor: colors.tint }]} />) : null}
          </View>
        )}

        <View style={styles.sectionRow}>
          <AppText variant="h2">{t('مختارات نَسَق')}</AppText>
          <AppText style={styles.link} onPress={() => navigation.navigate('Products', undefined)} accessibilityRole="link">{t('كل المنتجات')}</AppText>
        </View>
        {featured.isPending ? <SkeletonGrid count={2} /> : featured.isError ? <ErrorState message={(featured.error as Error).message} onRetry={() => featured.refetch()} /> : (
          <FlatList
            horizontal
            data={featured.data.items}
            keyExtractor={(p) => String(p.id)}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: space.md, paddingHorizontal: space.lg }}
            style={{ marginHorizontal: -space.lg }}
            renderItem={({ item }) => <ProductCard product={item} width={cardW} onPress={() => navigation.navigate('Product', { slug: item.slug, name: item.name })} />}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 46, height: 31 },
  brandName: { fontFamily: 'Tajawal_800ExtraBold', fontSize: 22, lineHeight: 26 },
  brandEn: { fontSize: 9, letterSpacing: 3, lineHeight: 12 },
  icons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ribbon: { backgroundColor: colors.olive, color: colors.ivory, textAlign: 'center', fontSize: 12, borderRadius: radius.sm, paddingVertical: 4, overflow: 'hidden' },
  hero: { marginTop: space.sm },
  section: { marginTop: space.md },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: space.xl },
  link: { textDecorationLine: 'underline', fontSize: 13 },
  cats: { flexDirection: 'row', gap: space.sm },
  cat: { flex: 1, minHeight: 150, borderRadius: radius.lg, padding: space.md, gap: space.xs, justifyContent: 'flex-end', ...elevation[2] },
  catName: { fontFamily: 'Tajawal_800ExtraBold', fontSize: 15, lineHeight: 22 },
  catHint: { fontSize: 11, lineHeight: 16, opacity: 0.85 },
  catCount: { fontSize: 11, opacity: 0.7, marginTop: 2 },
});
